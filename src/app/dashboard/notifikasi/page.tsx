'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCollection } from '@/firebase';
import type { Notification } from '@/lib/types';
import { Bell, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function NotifikasiPage() {
    const { data: notifications, loading, error } = useCollection<Notification>('notifications');

    const renderSkeletons = () => (
      Array.from({ length: 3 }).map((_, index) => (
        <Card key={index} className="flex items-start gap-4 p-4">
          <Skeleton className="h-8 w-8 rounded-full mt-1" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </Card>
      ))
    );

    return (
        <div className="container py-12 md:py-24">
            <div className="text-center space-y-2 mb-12">
                <h1 className="text-4xl font-headline font-bold">Notifikasi</h1>
                <p className="text-lg text-muted-foreground">
                    Pemberitahuan dan pengumuman penting untuk Anda.
                </p>
            </div>
            <div className="max-w-3xl mx-auto space-y-6">
                {loading && (
                  <div className="space-y-4">{renderSkeletons()}</div>
                )}
                {error && (
                    <Card className="bg-destructive/10 border-destructive text-destructive-foreground">
                        <CardHeader className="flex-row gap-4 items-center">
                            <AlertCircle />
                            <CardTitle>Gagal Memuat Notifikasi</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>{error.message}</p>
                        </CardContent>
                    </Card>
                )}
                {!loading && !notifications?.length && (
                    <Card>
                        <CardContent className="pt-6 text-center text-muted-foreground">
                            <p>Tidak ada notifikasi saat ini.</p>
                        </CardContent>
                    </Card>
                )}
                {notifications?.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0)).map((notification) => (
                    <Card key={notification.id}>
                        <CardHeader className="flex-row items-start gap-4 space-y-0">
                           <div className="bg-primary/10 text-primary p-2 rounded-full mt-1">
                             <Bell className="h-4 w-4" />
                           </div>
                           <div className='flex-1'>
                             <CardTitle className="text-lg">{notification.title}</CardTitle>
                             {notification.createdAt && (
                               <CardDescription>
                                 {new Date((notification.createdAt as any).seconds * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                               </CardDescription>
                             )}
                           </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{notification.content}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
