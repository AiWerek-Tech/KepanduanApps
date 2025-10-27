
'use client';

import {
  collection,
  onSnapshot,
  query,
  where,
  type CollectionReference,
  type DocumentData,
  type Query,
  type WhereFilterOp,
} from 'firebase/firestore';
import { useEffect, useMemo, useState, useCallback } from 'react';
import { useFirestore } from '../provider';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

interface CollectionData<T> {
  data: T[] | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

// Overload for when query object is passed
export function useCollection<T>(
  path: string,
  queryObj?: Query
): CollectionData<T>;

// Overload for when options object is passed
export function useCollection<T>(
  path: string,
  options?: {
    where?: [string, WhereFilterOp, any];
  }
): CollectionData<T>;


export function useCollection<T>(
  path: string,
  optionsOrQuery?: { where?: [string, WhereFilterOp, any] } | Query
): CollectionData<T> {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [trigger, setTrigger] = useState(0);

  const refetch = useCallback(() => setTrigger(t => t + 1), []);

  const collectionQuery = useMemo(() => {
    if (!firestore) return null;
    if (!path) return null; // Prevent running with an empty path

    // If optionsOrQuery is a Query object, use it directly
    if (optionsOrQuery && typeof (optionsOrQuery as any).firestore !== 'undefined') {
      return optionsOrQuery as Query;
    }

    const options = optionsOrQuery as { where?: [string, WhereFilterOp, any] };
    const whereClause = options?.where;

    // If whereClause is used, ensure the value is not undefined.
    // An undefined `where` value is a common cause of empty results.
    if (whereClause && whereClause[2] === undefined) {
      return null;
    }

    let q: Query | CollectionReference = collection(firestore, path);

    if (whereClause) {
      q = query(q, where(...whereClause));
    }
    return q;
  }, [firestore, path, optionsOrQuery]);


  useEffect(() => {
    // If the query is not ready (e.g., waiting for a user ID), 
    // set loading to false and data to empty array to avoid showing skeleton.
    if (!collectionQuery) {
      setLoading(false);
      setData([]);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(
      collectionQuery,
      (snapshot) => {
        const docs = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as T)
        );
        setData(docs);
        setLoading(false);
        setError(null);
      },
      async (err) => {
        const path = (collectionQuery as CollectionReference).path || 'sub-collection';
        const permissionError = new FirestorePermissionError({
          path: path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(permissionError);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionQuery, trigger]);

  return { data, loading, error, refetch };
}
