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
import { useEffect, useMemo, useState } from 'react';
import { useFirestore } from '../provider';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

interface CollectionData<T> {
  data: T[] | null;
  loading: boolean;
  error: Error | null;
}

export function useCollection<T>(
  path: string,
  options?: {
    where?: [string, WhereFilterOp, any];
  }
): CollectionData<T> {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const whereClause = options?.where;

  const collectionQuery = useMemo(() => {
    if (!firestore) return null;
    // If whereClause is defined but the value is falsy (e.g., empty string), don't create the query yet.
    if (whereClause && !whereClause[2]) return null;

    let q: Query | CollectionReference = collection(firestore, path);

    if (whereClause) {
      q = query(q, where(...whereClause));
    }
    return q;
  }, [firestore, path, whereClause]);

  useEffect(() => {
    // If the query couldn't be constructed (e.g., missing user ID),
    // set loading to false and don't proceed.
    if (!collectionQuery) {
      setLoading(false);
      setData([]); // Set data to empty array to avoid null state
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
      },
      async (err) => {
        const permissionError = new FirestorePermissionError({
          path: (collectionQuery as CollectionReference).path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(permissionError);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionQuery]);

  return { data, loading, error };
}
