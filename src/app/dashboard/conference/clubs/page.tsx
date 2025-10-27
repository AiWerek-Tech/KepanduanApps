
'use client';

import { useState, useMemo } from 'react';
import { useCollection, useFirestore, useUser, useDoc } from '@/firebase';
import type { Club, Conference, UserProfile } from '@/lib/types';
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
import ClubForm from '@/app/dashboard/admin/clubs/club-form';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from '@/components/ui/badge';

export default function ConferenceClubsPage() {
  const { user, loading: userLoading } = useUser();
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(user ? `users/${user.uid}` : '');
  
  const { data: clubs, loading: clubsLoading, error: clubsError, refetch } = useCollection<Club>('clubs', {
    where: userProfile?.conferenceId ? ['conferenceId', '==', userProfile.conferenceId] : undefined
  });
  
  const [clubToDelete, setClubToDelete] = useState<Club | null>(null);
  const firestore = useFirestore();
  const { toast } = useToast();

  const loading = userLoading || profileLoading || clubsLoading;
  const error = clubsError;

  const handleDelete = async () => {
    if (!clubToDelete) return;
    const docRef = doc(firestore, 'clubs', clubToDelete.id);
    deleteDoc(docRef)
      .then(() => {
        toast({
          title: 'Club Deleted',
          description: `"${clubToDelete.name}" has been successfully deleted.`,
        });
        setClubToDelete(null);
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
          description: 'You do not have permission to delete this club.',
        });
      });
  };

  const renderSkeletons = () =>
    Array.from({ length: 3 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell>
          <Skeleton className="h-5 w-3/4" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-5 w-1/2" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-5 w-1/4" />
        </TableCell>
        <TableCell className="text-right">
          <Skeleton className="h-9 w-20 ml-auto" />
        </TableCell>
      </TableRow>
    ));

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold">Manage Conference Clubs</h1>
          <p className="text-muted-foreground">
            Create, edit, and manage all clubs in your conference.
          </p>
        </div>
        {userProfile?.conferenceId && (
            <ClubForm 
                onSuccess={refetch} 
                defaultConferenceId={userProfile.conferenceId}
                isConferenceContext={true}
            />
        )}
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Club Name</TableHead>
              <TableHead>Church</TableHead>
              <TableHead>District</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && renderSkeletons()}
            {error && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-destructive">
                  Failed to load clubs: {error.message}
                </TableCell>
              </TableRow>
            )}
            {!loading && !userProfile?.conferenceId && (
                 <TableRow>
                    <TableCell colSpan={4} className="text-center">
                        You are not assigned to a conference. Please contact a Global Admin.
                    </TableCell>
                </TableRow>
            )}
            {!loading && userProfile?.conferenceId && !clubs?.length && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No clubs found in this conference. Get started by adding a new club.
                </TableCell>
              </TableRow>
            )}
            {clubs?.map((club) => (
              <TableRow key={club.id}>
                <TableCell className="font-medium">{club.name}</TableCell>
                <TableCell>{club.church || 'N/A'}</TableCell>
                <TableCell>{club.district || 'N/A'}</TableCell>
                <TableCell className="text-right">
                  <ClubForm 
                    club={club} 
                    onSuccess={refetch} 
                    defaultConferenceId={userProfile?.conferenceId}
                    isConferenceContext={true}
                   />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => setClubToDelete(club)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the club
                          "{clubToDelete?.name}".
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setClubToDelete(null)}>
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
