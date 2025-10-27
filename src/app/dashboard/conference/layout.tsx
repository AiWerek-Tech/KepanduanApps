
'use client';

import { useUser, useDoc } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ConferenceLayout({ children }: { children: React.ReactNode }) {
  const { user, loading: userLoading } = useUser();
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(user ? `users/${user.uid}` : '');
  const router = useRouter();

  const isLoading = userLoading || profileLoading;
  const isAuthorized = userProfile?.appRole === 'Conference Admin' || userProfile?.appRole === 'Global Admin';

  useEffect(() => {
    if (!isLoading && !user) {
      // If not loading and no user, redirect to login
      router.push('/login');
    } else if (!isLoading && user && !isAuthorized) {
      // If not loading, user exists, but is not authorized, redirect to dashboard
      router.push('/dashboard');
    }
  }, [isLoading, user, isAuthorized, router]);

  if (isLoading || !isAuthorized) {
    return (
        <div className="container py-12">
            <div className="space-y-4">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-6 w-2/3" />
            </div>
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-8">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        </div>
    );
  }

  return <>{children}</>;
}
