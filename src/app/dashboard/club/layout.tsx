
'use client';

import { useUser, useDoc } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ClubLayout({ children }: { children: React.ReactNode }) {
  const { user, loading: userLoading } = useUser();
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(user ? `users/${user.uid}` : '');
  const router = useRouter();

  const isLoading = userLoading || profileLoading;
  const isClubDirector = userProfile?.appRole === 'Club Director';

  useEffect(() => {
    if (!isLoading && !user) {
      // If not loading and no user, redirect to login
      router.push('/login');
    } else if (!isLoading && user && !isClubDirector) {
      // If not loading, user exists, but is not a club director, redirect to dashboard
      router.push('/dashboard');
    }
  }, [isLoading, user, isClubDirector, router]);

  if (isLoading || !isClubDirector) {
    return (
        <div className="container py-12">
            <div className="space-y-4">
                <Skeleton className="h-10 w-1/3" />
                <Skeleton className="h-6 w-2/3" />
            </div>
             <div className="border rounded-lg mt-8">
                 <div className="p-4 border-b"><Skeleton className="h-6 w-full" /></div>
                 <div className="p-4 border-b"><Skeleton className="h-6 w-full" /></div>
                 <div className="p-4"><Skeleton className="h-6 w-full" /></div>
            </div>
        </div>
    );
  }

  return <>{children}</>;
}
