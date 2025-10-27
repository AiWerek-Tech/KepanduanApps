
'use client';

import { useCollection, useUser, useDoc } from '@/firebase';
import type { UserProgress, Material } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, AlertCircle, CheckCircle, TrendingUp, Clock, XCircle } from 'lucide-react';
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

function ProgressStatusIndicator({ status }: { status: UserProgress['status'] }) {
    if (status === 'completed') {
        return (
            <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium text-sm hidden sm:inline">Selesai</span>
            </div>
        );
    }
    if (status === 'pending_review') {
        return (
            <div className="flex items-center gap-2 text-orange-500">
                <Clock className="h-5 w-5" />
                <span className="font-medium text-sm hidden sm:inline">Peninjauan</span>
            </div>
        );
    }
    if (status === 'needs_revision') {
        return (
            <div className="flex items-center gap-2 text-red-500">
                <XCircle className="h-5 w-5" />
                <span className="font-medium text-sm hidden sm:inline">Revisi</span>
            </div>
        );
    }
    return null;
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
    <Card className="hover:shadow-lg transition-shadow duration-300">
        <Link href={`/dashboard/materi/${material.id}`} className="block">
            <div className="flex items-center p-4 gap-4">
                <div className="bg-primary/10 text-primary p-3 rounded-md">
                    <BookOpen className="h-5 w-5" />
                </div>
                <div className="flex-1">
                    <p className="font-semibold text-lg">{material.title}</p>
                    <p className="text-sm text-muted-foreground">
                    Status diperbarui pada: {progress.completedAt ? new Date((progress.completedAt as any).seconds * 1000).toLocaleDateString('id-ID') : 'N/A'}
                    </p>
                </div>
                <ProgressStatusIndicator status={progress.status} />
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
    <div className="container py-12 md:py-16">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Progres Saya</h1>
        <p className="text-lg text-muted-foreground">
          Lihat semua materi yang telah Anda ajukan atau selesaikan. Klik untuk meninjau kembali.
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
            <CardContent className="pt-0">
              <p>{error.message}</p>
            </CardContent>
          </Card>
        )}
        {!isLoading && !userProgress?.length && (
          <Card>
            <CardContent className="pt-6">
                <div className="flex flex-col items-center gap-4 text-center py-8">
                    <TrendingUp className="h-16 w-16 text-muted-foreground/30" />
                    <h3 className="text-xl font-semibold">Anda Belum Memulai!</h3>
                    <p className="text-muted-foreground max-w-sm">Sepertinya Anda belum menyelesaikan materi apa pun. Mari mulai petualangan belajar Anda!</p>
                    <Link href="/dashboard/materi" className="text-primary font-semibold hover:underline mt-2">
                        Jelajahi Materi Sekarang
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
