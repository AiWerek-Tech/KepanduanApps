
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
    where?: [string, WhereFilterOp, any] | [string, WhereFilterOp, any][];
  }
): CollectionData<T>;


export function useCollection<T>(
  path: string,
  optionsOrQuery?: { where?: [string, WhereFilterOp, any] | [string, WhereFilterOp, any][] } | Query
): CollectionData<T> {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [trigger, setTrigger] = useState(0);

  const refetch = useCallback(() => setTrigger(t => t + 1), []);

  const collectionQuery = useMemo(() => {
    if (!firestore || !path) return null;

    if (optionsOrQuery && typeof (optionsOrQuery as any).firestore !== 'undefined') {
      return optionsOrQuery as Query;
    }
    
    const options = optionsOrQuery as { where?: [string, WhereFilterOp, any] | [string, WhereFilterOp, any][] };
    let q: Query | CollectionReference = collection(firestore, path);

    if (options?.where) {
        if (Array.isArray(options.where[0])) {
             const whereClauses = options.where as [string, WhereFilterOp, any][];
             const validClauses = whereClauses.filter(clause => clause[2] !== undefined);
             if (validClauses.length < whereClauses.length) {
                 return null; // A dependency for a query is not ready
             }
             q = query(q, ...validClauses.map(c => where(...c)));
        } else {
            const whereClause = options.where as [string, WhereFilterOp, any];
            if (whereClause[2] === undefined) {
                return null;
            }
            q = query(q, where(...whereClause));
        }
    }

    return q;
  }, [firestore, path, optionsOrQuery]);


  useEffect(() => {
    // This effect depends on `trigger` to allow manual refetching.
    if (!collectionQuery) {
      setLoading(false);
      setData([]); // Set to empty array to signify "no data" state vs "loading"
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionQuery, trigger]);

  return { data, loading, error, refetch };
}
