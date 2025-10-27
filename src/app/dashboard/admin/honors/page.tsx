
'use client';

import { useState } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import type { Honor } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import HonorForm from './honor-form';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export default function AdminHonorsPage() {
  const { data: honors, loading, error, refetch } = useCollection<Honor>('honors');
  const [honorToDelete, setHonorToDelete] = useState<Honor | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!honorToDelete) return;
    const docRef = doc(firestore, 'honors', honorToDelete.id);
    deleteDoc(docRef)
      .then(() => {
        toast({
          title: 'Honor Deleted',
          description: `"${honorToDelete.name}" has been successfully deleted.`,
        });
        setHonorToDelete(null);
        refetch();
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({
          variant: 'destructive',
          title: 'Delete Failed',
          description: 'You do not have permission to delete this honor.',
        });
      });
  };

  const renderSkeletons = () =>
    Array.from({ length: 5 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell><Skeleton className="h-10 w-10 rounded-full" /></TableCell>
        <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/2" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-9 w-20 ml-auto" /></TableCell>
      </TableRow>
    ));

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold">Manage Honors</h1>
          <p className="text-muted-foreground">
            Create, edit, and manage all available honors.
          </p>
        </div>
        <HonorForm onSuccess={refetch} />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patch</TableHead>
              <TableHead>Honor Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && renderSkeletons()}
            {error && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-destructive">
                  Failed to load honors: {error.message}
                </TableCell>
              </TableRow>
            )}
            {!loading && !honors?.length && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No honors found. Get started by adding a new honor.
                </TableCell>
              </TableRow>
            )}
            {honors?.map((honor) => (
              <TableRow key={honor.id}>
                <TableCell>
                  {honor.patchImageUrl ? (
                    <Image src={honor.patchImageUrl} alt={honor.name} width={40} height={40} className="rounded-full object-cover" />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground">
                      No img
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{honor.name}</TableCell>
                <TableCell><Badge variant="secondary">{honor.category}</Badge></TableCell>
                <TableCell className="text-right">
                  <HonorForm honor={honor} onSuccess={refetch} />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => setHonorToDelete(honor)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the honor
                          "{honorToDelete?.name}".
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setHonorToDelete(null)}>
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDelete}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
