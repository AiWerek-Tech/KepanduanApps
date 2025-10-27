
'use client';

import { useState } from 'react';
import { useCollection } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import UserForm from './user-form';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function AdminUsersPage() {
  const { data: users, loading, error, refetch } = useCollection<UserProfile>('users');

  const renderSkeletons = () => (
    Array.from({ length: 5 }).map((_, index) => (
      <TableRow key={index}>
        <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/2" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/4" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/4" /></TableCell>
        <TableCell><Skeleton className="h-5 w-1/4" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-9 w-10 ml-auto" /></TableCell>
      </TableRow>
    ))
  );
  
  const getBadgeVariant = (role: UserProfile['appRole']) => {
    switch (role) {
      case 'Global Admin':
        return 'destructive';
      case 'Conference Admin':
        return 'default';
      case 'Club Director':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="container py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold">Manage Users</h1>
          <p className="text-muted-foreground">
            View, assign roles, and manage all users in the system.
          </p>
        </div>
        <Button disabled>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add User (Coming Soon)
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Display Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>App Role</TableHead>
              <TableHead>Conference ID</TableHead>
              <TableHead>Club ID</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && renderSkeletons()}
            {error && <TableRow><TableCell colSpan={6} className="text-center text-destructive">Failed to load users: {error.message}</TableCell></TableRow>}
            {!loading && !users?.length && <TableRow><TableCell colSpan={6} className="text-center">No users found.</TableCell></TableRow>}
            {users?.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.displayName || 'N/A'}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                    {user.appRole ? <Badge variant={getBadgeVariant(user.appRole)}>{user.appRole}</Badge> : <Badge variant="secondary">N/A</Badge>}
                </TableCell>
                <TableCell>{user.conferenceId || 'N/A'}</TableCell>
                <TableCell>{user.clubId || 'N/A'}</TableCell>
                <TableCell className="text-right">
                    <UserForm userProfile={user} onSuccess={refetch} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
