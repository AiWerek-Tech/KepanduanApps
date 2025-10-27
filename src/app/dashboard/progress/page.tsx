
'use client';

import { useCollection, useUser, useFirestore, useDoc } from '@/firebase';
import type { UserProgress, Material } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import Link from 'next/link';

function ProgressSkeleton() {
  return Array.from({ length: 4 }).map((_, index) => (
    <Card key={index} className="flex items-center p-4 gap-4">
      <Skeleton className="h-10 w-10 rounded-md" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <Skeleton className="h-6 w-24" />
    </Card>
  ));
}

function ProgressItem({ progress }: { progress: UserProgress }) {
  const { data: material, loading } = useDoc<Material>(`materials/${progress.materialId}`);

  if (loading) {
    return (
      <Card className="flex items-center p-4 gap-4">
        <Skeleton className="h-10 w-10 rounded-md" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-6 w-24" />
      </Card>
    );
  }

  if (!material) return null;

  return (
    <Card className="hover:shadow-md transition-shadow">
        <Link href={`/dashboard/materi/${material.id}`}>
            <div className="flex items-center p-4 gap-4">
                <div className="bg-primary/10 text-primary p-3 rounded-md">
                    <BookOpen className="h-5 w-5" />
                </div>
                <div className="flex-1">
                    <p className="font-semibold">{material.title}</p>
                    <p className="text-sm text-muted-foreground">
                    Selesai pada: {progress.completedAt ? new Date((progress.completedAt as any).seconds * 1000).toLocaleDateString('id-ID') : 'N/A'}
                    </p>
                </div>
                <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium text-sm">Selesai</span>
                </div>
            </div>
      </Link>
    </Card>
  );
}

export default function ProgressPage() {
  const { user, loading: userLoading } = useUser();
  const { data: userProgress, loading: progressLoading, error } = useCollection<UserProgress>(
    user ? `users/${user.uid}/progress` : ''
  );

  const isLoading = userLoading || progressLoading;

  return (
    <div className="container py-12 md:py-24">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Progres Saya</h1>
        <p className="text-lg text-muted-foreground">
          Lihat semua materi yang telah Anda selesaikan.
        </p>
      </div>
      <div className="max-w-4xl mx-auto space-y-4">
        {isLoading && <ProgressSkeleton />}
        {error && (
          <Card className="bg-destructive/10 border-destructive text-destructive-foreground">
            <CardHeader className="flex-row gap-4 items-center">
              <AlertCircle />
              <CardTitle>Gagal Memuat Progres</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{error.message}</p>
            </CardContent>
          </Card>
        )}
        {!isLoading && !userProgress?.length && (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
                <div className="flex flex-col items-center gap-4">
                    <TrendingUp className="h-12 w-12 text-muted-foreground/50" />
                    <p>Anda belum menyelesaikan materi apa pun.</p>
                    <Link href="/dashboard/materi" className="text-primary hover:underline">
                        Mulai jelajahi materi sekarang!
                    </Link>
                </div>
            </CardContent>
          </Card>
        )}
        {!isLoading && userProgress?.map((progressItem) => (
          <ProgressItem key={progressItem.id} progress={progressItem} />
        ))}
      </div>
    </div>
  );
}
