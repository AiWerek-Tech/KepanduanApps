
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Recommendations from './recommendations';
import { useUser } from '@/firebase';
import { useDoc } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Suspense } from 'react';

function DashboardLoadingSkeleton() {
  return (
    <div className="grid gap-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-5 w-3/4" />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card><CardHeader><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-32 mt-2" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
        <Card><CardHeader><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-32 mt-2" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
        <Card><CardHeader><Skeleton className="h-5 w-24" /><Skeleton className="h-4 w-32 mt-2" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
      </div>
       <div>
        <Skeleton className="h-7 w-1/3 mb-4" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-12 w-full" /></CardContent><CardContent><Skeleton className="h-10 w-full" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-12 w-full" /></CardContent><CardContent><Skeleton className="h-10 w-full" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-12 w-full" /></CardContent><CardContent><Skeleton className="h-10 w-full" /></CardContent></Card>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(user ? `users/${user.uid}` : '');

  const loading = userLoading || profileLoading;

  if (loading) {
    return <DashboardLoadingSkeleton />;
  }

  return (
    <div className="grid gap-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
        <p className="text-muted-foreground">
          Selamat datang kembali, {userProfile?.displayName || user?.displayName}! Berikut adalah ringkasan untukmu.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Placeholder cards for user stats - can be implemented later */}
        <Card>
          <CardHeader>
            <CardTitle>Progress Saya</CardTitle>
            <CardDescription>Modul Selesai</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">0 / 0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Kepahaman</CardTitle>
            <CardDescription>Lencana Diperoleh</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Peran Saat Ini</CardTitle>
            <CardDescription>Status Anda dalam sistem</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProfile?.appRole || 'Anggota'}</div>
          </CardContent>
        </Card>
      </div>
      
      <div>
        <h2 className="text-2xl font-bold font-headline mb-4">Rekomendasi AI Untukmu</h2>
        <Suspense fallback={<DashboardLoadingSkeleton />}>
            <Recommendations />
        </Suspense>
      </div>
    </div>
  );
}
