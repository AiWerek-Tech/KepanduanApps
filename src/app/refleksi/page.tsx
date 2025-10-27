'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useUser, useCollection } from '@/firebase';
import type { Reflection } from '@/lib/types';
import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Skeleton } from '@/components/ui/skeleton';

export default function RefleksiPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [newReflection, setNewReflection] = useState('');
    const [loadingSubmit, setLoadingSubmit] = useState(false);

    // Fetching existing reflections for the logged-in user
    const { data: reflections, loading, error } = useCollection<Reflection>('reflections', {
        where: user ? ['userId', '==', user.uid] : undefined
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !firestore || !newReflection.trim()) return;

        setLoadingSubmit(true);
        const reflectionData = {
            userId: user.uid,
            materialId: 'general', // Placeholder, to be replaced with actual material ID
            content: newReflection,
            createdAt: serverTimestamp(),
        };
        
        const reflectionsCol = collection(firestore, 'reflections');
        
        addDoc(reflectionsCol, reflectionData)
            .then(() => {
                setNewReflection('');
                toast({
                    title: 'Refleksi Disimpan!',
                    description: 'Refleksi Anda telah berhasil disimpan.',
                });
            })
            .catch(async (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: reflectionsCol.path,
                    operation: 'create',
                    requestResourceData: reflectionData,
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setLoadingSubmit(false);
            });
    };
    
    const renderSkeletons = () => (
      Array.from({ length: 2 }).map((_, index) => (
        <Card key={index}>
            <CardHeader>
                <Skeleton className="h-5 w-1/4" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4 mt-2" />
            </CardContent>
        </Card>
      ))
    );

    return (
        <div className="container py-12 md:py-24">
            <div className="space-y-2 mb-12">
                <h1 className="text-4xl font-headline font-bold text-center">Refleksi Saya</h1>
                <p className="text-lg text-muted-foreground text-center">
                    Tulis dan lihat kembali catatan pembelajaran Anda.
                </p>
            </div>

            <div className="max-w-4xl mx-auto space-y-8">
                {/* Form to add new reflection */}
                <Card>
                    <CardHeader>
                        <CardTitle>Tulis Refleksi Baru</CardTitle>
                        <CardDescription>Apa yang telah Anda pelajari hari ini?</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent>
                            <Textarea
                                placeholder="Tuliskan pemikiran Anda di sini..."
                                value={newReflection}
                                onChange={(e) => setNewReflection(e.target.value)}
                                disabled={!user || loadingSubmit}
                            />
                            {!user && !loading && <p className="text-sm text-destructive mt-2">Anda harus masuk untuk menulis refleksi.</p>}
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" disabled={!user || loadingSubmit || !newReflection.trim()}>
                                {loadingSubmit ? 'Menyimpan...' : 'Simpan Refleksi'}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>

                {/* List of existing reflections */}
                <div className="space-y-4">
                    <h2 className="text-2xl font-headline font-bold">Riwayat Refleksi</h2>
                    {loading && renderSkeletons()}
                    {error && <p className="text-destructive">Gagal memuat refleksi: {error.message}</p>}
                    {!loading && !reflections?.length && (
                        <p className="text-muted-foreground">{user ? 'Anda belum memiliki refleksi.' : 'Masuk untuk melihat riwayat refleksi Anda.'}</p>
                    )}
                    {reflections?.map((reflection) => (
                        <Card key={reflection.id}>
                            <CardHeader>
                                <CardDescription>
                                    {reflection.createdAt ? new Date((reflection.createdAt as any).seconds * 1000).toLocaleDateString('id-ID', {
                                        day: 'numeric', month: 'long', year: 'numeric'
                                    }) : 'Tanggal tidak diketahui'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p>{reflection.content}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
