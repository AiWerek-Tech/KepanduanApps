
'use client';

import { useDoc } from '@/firebase';
import type { Material } from '@/lib/types';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Youtube, FileText, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MaterialDetailPage({ params }: { params: { id: string } }) {
  const { data: material, loading } = useDoc<Material>(`materials/${params.id}`);

  if (loading) {
    return (
      <div className="container py-12">
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-4 w-1/2 mb-8" />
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
    );
  }

  if (!material) {
    notFound();
  }
  
  // Extract YouTube video ID from URL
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
                 {/* This is where markdown content would be rendered */}
                <p>{material.textContent}</p>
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
        
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Sumber Daya</CardTitle>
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
                            <a href={`https://drive.google.com/file/d/${material.audioUrl}/view`} target="_blank" rel="noopener noreferrer">
                                <Mic className="mr-2 h-4 w-4" /> Dengarkan Audio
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
            {/* Reflection component will go here later */}
        </div>

      </div>
    </div>
  );
}
