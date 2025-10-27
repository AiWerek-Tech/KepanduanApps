
'use client';

import { useDoc, useUser, useCollection, useFirestore } from '@/firebase';
import type { Material, UserProgress } from '@/lib/types';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Youtube, FileText, Mic, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { collection, addDoc, serverTimestamp, where, query, updateDoc, doc } from 'firebase/firestore';
import { useMemo, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function MaterialDetailPage({ params }: { params: { id: string } }) {
  const { data: material, loading: materialLoading } = useDoc<Material>(`materials/${params.id}`);
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // This query will be re-used to fetch the progress data.
  const progressQuery = useMemo(() => {
    if (!user?.uid || !firestore) return null;
    return query(
      collection(firestore, 'progress'),
      where('userId', '==', user.uid),
      where('materialId', '==', params.id)
    );
  }, [user?.uid, firestore, params.id]);

  // We use the query object directly with useCollection
  const { data: progressData, loading: progressLoading, refetch } = useCollection<UserProgress>(
    'progress',
    progressQuery ?? undefined
  );
  
  const userProgress = useMemo(() => (progressData && progressData.length > 0 ? progressData[0] : null), [progressData]);

  const loading = materialLoading || userLoading || progressLoading;

  const handleSubmitProgress = async () => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
      return;
    }
    setIsSubmitting(true);

    // If user has a 'needs_revision' progress, update it to 'pending_review'
    if (userProgress && userProgress.status === 'needs_revision') {
        const progressDocRef = doc(firestore, 'progress', userProgress.id);
        updateDoc(progressDocRef, {
            status: 'pending_review',
            completedAt: serverTimestamp()
        })
        .then(() => {
            toast({ title: 'Progres Diajukan Kembali', description: `"${material?.title}" telah diajukan kembali untuk peninjauan.` });
            refetch(); // Refetch to update the UI
        })
        .catch(err => {
            const permissionError = new FirestorePermissionError({
                path: progressDocRef.path,
                operation: 'update',
                requestResourceData: { status: 'pending_review' },
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setIsSubmitting(false);
        });
    } else {
        // Otherwise, create a new progress document
        const progressCollectionRef = collection(firestore, 'progress');
        const newProgress: Omit<UserProgress, 'id'> = {
        userId: user.uid,
        materialId: params.id,
        status: 'pending_review',
        completedAt: serverTimestamp() as any,
        clubYear: new Date().getFullYear().toString(), 
        };
        
        addDoc(progressCollectionRef, newProgress)
        .then(() => {
            toast({ title: 'Progres Diajukan', description: `"${material?.title}" telah diajukan untuk peninjauan.` });
            refetch();
        })
        .catch(err => {
            const permissionError = new FirestorePermissionError({
            path: progressCollectionRef.path,
            operation: 'create',
            requestResourceData: newProgress,
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setIsSubmitting(false);
        });
    }
  };

  if (loading) {
    return (
      <div className="container py-12">
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-4 w-1/2 mb-8" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/4" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
             <Card><CardContent className="p-6"><Skeleton className="h-10 w-full" /></CardContent></Card>
             <Card><CardHeader><Skeleton className="h-5 w-24" /></CardHeader><CardContent className="space-y-3"><Skeleton className="h-9 w-full" /><Skeleton className="h-9 w-full" /></CardContent></Card>
          </div>
        </div>
      </div>
    );
  }

  if (!material) {
    notFound();
  }
  
  const getYoutubeEmbedUrl = (url: string) => {
    try {
      const videoUrl = new URL(url);
      const videoId = videoUrl.searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    } catch (e) {
      return null;
    }
  };

  const youtubeEmbedUrl = material.youtubeUrl ? getYoutubeEmbedUrl(material.youtubeUrl) : null;
  const googleDrivePdfEmbedUrl = material.pdfUrl ? `https://drive.google.com/file/d/${material.pdfUrl}/preview` : null;
  const googleDriveAudioStreamUrl = material.audioUrl ? `https://docs.google.com/uc?export=download&id=${material.audioUrl}` : null;


  const renderActionButton = () => {
    if (userProgress) {
        switch (userProgress.status) {
            case 'completed':
                return (
                    <Button disabled className='w-full bg-green-600 hover:bg-green-600'>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Selesai
                    </Button>
                );
            case 'pending_review':
                 return (
                    <Button disabled className='w-full'>
                        <Clock className="mr-2 h-4 w-4" />
                        Menunggu Peninjauan
                    </Button>
                );
            case 'needs_revision':
                return (
                    <Button onClick={handleSubmitProgress} disabled={isSubmitting || !user} className='w-full' variant='destructive'>
                        <AlertTriangle className="mr-2 h-4 w-4" />
                        Perlu Revisi, Ajukan Kembali
                    </Button>
                );
        }
    }
    return (
        <Button onClick={handleSubmitProgress} disabled={isSubmitting || !user} className='w-full'>
            {isSubmitting ? 'Mengajukan...' : 'Tandai Selesai & Ajukan Peninjauan'}
        </Button>
    );
  };


  return (
    <div className="container py-12 md:py-16">
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-headline font-bold">{material.title}</h1>
        <p className="text-lg text-muted-foreground">Kelas: {material.classLevel || 'Umum'} | Kategori: {material.category || 'Tidak ada kategori'}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          
          {youtubeEmbedUrl && (
             <Card>
                <CardHeader>
                    <CardTitle className='flex items-center gap-2'><Youtube /> Video Pembelajaran</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="aspect-video">
                        <iframe
                            src={youtubeEmbedUrl}
                            title="YouTube video player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full rounded-lg"
                        ></iframe>
                    </div>
                </CardContent>
             </Card>
          )}

          {material.textContent && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'><BookOpen /> Isi Materi</CardTitle>
              </CardHeader>
              <CardContent className="prose dark:prose-invert max-w-none whitespace-pre-wrap">
                <p>{material.textContent}</p>
              </CardContent>
            </Card>
          )}

           {googleDriveAudioStreamUrl && (
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'><Mic /> Materi Audio</CardTitle>
              </CardHeader>
              <CardContent>
                <audio controls className="w-full">
                  <source src={googleDriveAudioStreamUrl} type="audio/mpeg" />
                  Browser Anda tidak mendukung elemen audio.
                </audio>
              </CardContent>
            </Card>
          )}
          
          {googleDrivePdfEmbedUrl && (
            <Card>
                <CardHeader>
                    <CardTitle className='flex items-center gap-2'><FileText /> Dokumen PDF</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="aspect-[4/5] w-full">
                       <iframe src={googleDrivePdfEmbedUrl} className="w-full h-full rounded-lg border" />
                    </div>
                </CardContent>
            </Card>
          )}

        </div>
        
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Status Progres</CardTitle>
                </CardHeader>
                <CardContent>
                    {renderActionButton()}
                    {!user && !userLoading && <p className="text-xs text-center text-muted-foreground mt-2">Anda harus login untuk menyimpan progres.</p>}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Sumber Daya Tambahan</CardTitle>
                    <CardDescription>File dan tautan pendukung.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {material.pdfUrl && (
                        <Button asChild variant="outline" className='w-full justify-start'>
                            <a href={`https://drive.google.com/file/d/${material.pdfUrl}/view`} target="_blank" rel="noopener noreferrer">
                                <FileText className="mr-2 h-4 w-4" /> Unduh PDF
                            </a>
                        </Button>
                    )}
                    {material.audioUrl && (
                         <Button asChild variant="outline" className='w-full justify-start'>
                            <a href={`https://docs.google.com/uc?export=download&id=${material.audioUrl}`} target="_blank" rel="noopener noreferrer">
                                <Mic className="mr-2 h-4 w-4" /> Unduh Audio
                            </a>
                        </Button>
                    )}
                     {material.youtubeUrl && (
                         <Button asChild variant="outline" className='w-full justify-start'>
                            <a href={material.youtubeUrl} target="_blank" rel="noopener noreferrer">
                                <Youtube className="mr-2 h-4 w-4" /> Tonton di YouTube
                            </a>
                        </Button>
                    )}
                    {!material.pdfUrl && !material.audioUrl && !material.youtubeUrl && (
                        <p className="text-sm text-muted-foreground">Tidak ada sumber daya tambahan.</p>
                    )}
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}
