
'use client';

import { useCollection, useDoc, useUser } from '@/firebase';
import type { UserProfile, UserProgress, Material } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Check, X } from 'lucide-react';
import { useMemo } from 'react';

type ProgressWithDetails = UserProgress & {
  user?: UserProfile;
  material?: Material;
};

export default function ClubProgressManagementPage() {
  const { user } = useUser();
  const { data: leaderProfile } = useDoc<UserProfile>(user ? `users/${user.uid}` : '');
  
  // 1. Get all users in the same club as the leader
  const { data: clubMembers, loading: membersLoading } = useCollection<UserProfile>('users', {
    where: leaderProfile ? ['clubId', '==', leaderProfile.clubId] : undefined
  });

  // 2. For each member, get their progress items that are pending review
  // This is a simplified approach. In a real-world, large-scale app, this would be done with a more efficient query or cloud functions.
  const memberIds = useMemo(() => clubMembers?.map(m => m.id) || [], [clubMembers]);
  const { data: allProgress, loading: progressLoading } = useCollection<UserProgress>('progress', {
    where: ['status', '==', 'pending_review']
  });

  const pendingReviews = useMemo(() => {
    if (!allProgress || !memberIds.length) return [];
    return allProgress
        .filter(p => memberIds.includes(p.userId))
        .map(p => {
            const member = clubMembers?.find(m => m.id === p.userId);
            return { ...p, user: member };
        });
  }, [allProgress, memberIds, clubMembers]);

  // For simplicity, we fetch all materials. In a production app, you might fetch them on demand.
  const { data: materials, loading: materialsLoading } = useCollection<Material>('materials');

  const detailedPendingReviews: ProgressWithDetails[] = useMemo(() => {
    if (!materials) return pendingReviews;
    return pendingReviews.map(p => ({
      ...p,
      material: materials.find(m => m.id === p.materialId),
    }));
  }, [pendingReviews, materials]);
  
  const loading = membersLoading || progressLoading || materialsLoading;

  const renderSkeletons = () =>
    Array.from({ length: 3 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
        <TableCell><Skeleton className="h-5 w-full" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/2" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-9 w-24 ml-auto" /></TableCell>
      </TableRow>
    ));

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-headline font-bold">Manage Progress</h1>
        <p className="text-muted-foreground">
          Review and approve pending material submissions from your club members.
        </p>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member Name</TableHead>
              <TableHead>Material</TableHead>
              <TableHead>Submission Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && renderSkeletons()}
            {!loading && detailedPendingReviews.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No pending submissions to review.
                </TableCell>
              </TableRow>
            )}
            {!loading && detailedPendingReviews.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.user?.displayName || 'Unknown User'}</TableCell>
                <TableCell>{item.material?.title || 'Unknown Material'}</TableCell>
                <TableCell>{item.completedAt ? new Date((item.completedAt as any).seconds * 1000).toLocaleDateString() : 'N/A'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" disabled>
                    <Check className="h-4 w-4 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="icon" disabled>
                    <X className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
