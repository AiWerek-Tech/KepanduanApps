
'use client';

import { useState } from 'react';
import { useCollection, useFirestore } from '@/firebase';
import type { Material } from '@/lib/types';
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
import MaterialForm from './material-form';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function AdminMateriPage() {
  const { data: materials, loading, error, refetch } = useCollection<Material>('materials');
  const [materialToDelete, setMaterialToDelete] = useState<Material | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!materialToDelete) return;
    const docRef = doc(firestore, 'materials', materialToDelete.id);
    deleteDoc(docRef)
        .then(() => {
            toast({
                title: 'Material Deleted',
                description: `"${materialToDelete.title}" has been successfully deleted.`,
            });
            setMaterialToDelete(null);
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
                description: 'You do not have permission to delete this material.',
            });
        });
  };

  const renderSkeletons = () => (
    Array.from({ length: 5 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/2" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/4" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-9 w-20 ml-auto" /></TableCell>
      </TableRow>
    ))
  );

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold">Manage Materials</h1>
          <p className="text-muted-foreground">
            Create, edit, and delete learning materials.
          </p>
        </div>
        <MaterialForm onSuccess={refetch} />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Class Level</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && renderSkeletons()}
            {error && <TableRow><TableCell colSpan={4} className="text-center text-destructive">Failed to load materials: {error.message}</TableCell></TableRow>}
            {!loading && !materials?.length && <TableRow><TableCell colSpan={4} className="text-center">No materials found.</TableCell></TableRow>}
            {materials?.map((material) => (
              <TableRow key={material.id}>
                <TableCell className="font-medium">{material.title}</TableCell>
                <TableCell>{material.classLevel || 'N/A'}</TableCell>
                <TableCell>{material.category || 'N/A'}</TableCell>
                <TableCell className="text-right">
                  <MaterialForm material={material} onSuccess={refetch} />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => setMaterialToDelete(material)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the material
                          "{materialToDelete?.title}".
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setMaterialToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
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
