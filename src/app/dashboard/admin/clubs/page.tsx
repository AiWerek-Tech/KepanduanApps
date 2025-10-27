'use client';

import { useCollection } from '@/firebase';
import type { Club } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function AdminClubsPage() {
  const { data: clubs, loading, error } = useCollection<Club>('clubs');

  const renderSkeletons = () => (
    Array.from({ length: 3 }).map((_, index) => (
      <Card key={index}>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-4 w-full" />
        </CardContent>
      </Card>
    ))
  );

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold">Manage Clubs</h1>
          <p className="text-muted-foreground">
            Create, edit, and manage all clubs in the system.
          </p>
        </div>
        <Button disabled>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Club (Coming Soon)
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
         {loading && renderSkeletons()}
         {error && <p className="text-destructive col-span-full">Failed to load clubs: {error.message}</p>}
         {!loading && !clubs?.length && (
            <div className="col-span-full text-center py-12 border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-medium">No Clubs Found</h3>
                <p className="text-muted-foreground">Get started by adding a new club.</p>
            </div>
         )}
         {clubs?.map((club) => (
            <Card key={club.id}>
                <CardHeader>
                    <CardTitle>{club.name}</CardTitle>
                    <CardDescription>{club.conference || 'N/A'}</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Church: {club.church || 'N/A'}</p>
                </CardContent>
            </Card>
         ))}
      </div>
    </div>
  );
}
