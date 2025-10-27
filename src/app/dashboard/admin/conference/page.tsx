
'use client';

import { useState } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import type { Conference } from '@/lib/types';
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
import ConferenceForm from './conference-form';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Image from 'next/image';

export default function AdminConferencesPage() {
  const { data: conferences, loading, error, refetch } = useCollection<Conference>('conferences');
  const [conferenceToDelete, setConferenceToDelete] = useState<Conference | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!conferenceToDelete) return;
    const docRef = doc(firestore, 'conferences', conferenceToDelete.id);
    deleteDoc(docRef)
      .then(() => {
        toast({
          title: 'Conference Deleted',
          description: `"${conferenceToDelete.name}" has been successfully deleted.`,
        });
        setConferenceToDelete(null);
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
          description: 'You do not have permission to delete this conference.',
        });
      });
  };

  const renderSkeletons = () =>
    Array.from({ length: 3 }).map((_, index) => (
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
          <h1 className="text-3xl font-headline font-bold">Manage Conferences</h1>
          <p className="text-muted-foreground">
            Create, edit, and manage all regional conferences.
          </p>
        </div>
        <ConferenceForm onSuccess={refetch} />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Logo</TableHead>
              <TableHead>Conference Name</TableHead>
              <TableHead>Region</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && renderSkeletons()}
            {error && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-destructive">
                  Failed to load conferences: {error.message}
                </TableCell>
              </TableRow>
            )}
            {!loading && !conferences?.length && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No conferences found. Get started by adding one.
                </TableCell>
              </TableRow>
            )}
            {conferences?.map((conf) => (
              <TableRow key={conf.id}>
                 <TableCell>
                  {conf.logoUrl ? (
                    <Image src={conf.logoUrl} alt={conf.name} width={40} height={40} className="rounded-full" />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground">
                      No img
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{conf.name}</TableCell>
                <TableCell>{conf.region}</TableCell>
                <TableCell className="text-right">
                  <ConferenceForm conference={conf} onSuccess={refetch} />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => setConferenceToDelete(conf)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the conference
                          "{conferenceToDelete?.name}".
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setConferenceToDelete(null)}>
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
