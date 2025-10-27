
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Users, UserCheck, BookOpen, BarChart3, Megaphone } from 'lucide-react';
import { useDoc, useUser } from '@/firebase';
import type { Conference, UserProfile } from '@/lib/types';

export default function ConferenceDashboardPage() {
    const { user } = useUser();
    const { data: userProfile } = useDoc<UserProfile>(user ? `users/${user.uid}` : '');
    const { data: conference } = useDoc<Conference>(userProfile && userProfile.conferenceId ? `conferences/${userProfile.conferenceId}` : '');

    return (
        <div className="container py-12">
            <div className="space-y-2 mb-8">
                <h1 className="text-3xl font-headline font-bold">Conference Dashboard</h1>
                <p className="text-muted-foreground">
                    Mengelola wilayah {conference?.name || 'Anda'}.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Users /> Kelola Klub</CardTitle>
                        <CardDescription>Lihat, tambah, dan kelola semua klub di wilayah Anda.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Button asChild>
                            <Link href="/dashboard/conference/clubs">
                                Kelola Klub
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><UserCheck /> Monitor Mentorship</CardTitle>
                        <CardDescription>Pantau progres mentorship CMG di seluruh konferens.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button disabled>
                            Lihat Mentorship (Segera Hadir)
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><BookOpen /> Laporan Materi</CardTitle>
                        <CardDescription>Analisis materi yang paling banyak dipelajari di wilayah Anda.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button disabled>
                           Lihat Laporan (Segera Hadir)
                        </Button>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><BarChart3 /> Statistik Regional</CardTitle>
                        <CardDescription>Lihat data agregat pertumbuhan anggota dan klub.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button disabled>
                           Lihat Statistik (Segera Hadir)
                        </Button>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Megaphone /> Buat Pengumuman</CardTitle>
                        <CardDescription>Kirim pengumuman ke semua klub di wilayah Anda.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button disabled>
                           Buat Pengumuman (Segera Hadir)
                        </Button>
                    </CardContent>
                </Card>

            </div>
        </div>
    );
}
