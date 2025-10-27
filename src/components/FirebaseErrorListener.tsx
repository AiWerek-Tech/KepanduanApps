'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (error: Error) => {
      // In a real app, you might want to log this to a service like Sentry
      console.error(error);

      if (error instanceof FirestorePermissionError) {
        // For developers, show a detailed toast in development
        if (process.env.NODE_ENV === 'development') {
          toast({
            variant: 'destructive',
            title: 'Firestore Permission Error',
            description: (
              <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
                <code className="text-white">{error.message}</code>
              </pre>
            ),
            duration: 20000, // Show for longer
          });
        } else {
          // For production users, show a generic message
          toast({
            variant: 'destructive',
            title: 'An error occurred',
            description: 'Could not complete the request. Please try again later.',
          });
        }
      } else {
         toast({
            variant: 'destructive',
            title: 'Uh oh! Something went wrong.',
            description: 'There was a problem with your request.',
        });
      }
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, [toast]);

  return null;
}
