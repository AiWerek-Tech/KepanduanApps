'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { useCollection } from '@/firebase';
import type { Material } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function MateriPage() {
  const { data: materials, loading, error } = useCollection<Material>('materials');

  const renderSkeletons = () => (
    Array.from({ length: 3 }).map((_, index) => (
      <Card key={index}>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full mt-2" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-full" />
        </CardFooter>
      </Card>
    ))
  );

  return (
    <div className="container py-12 md:py-24">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Materi Pembelajaran</h1>
        <p className="text-lg text-muted-foreground">
          Jelajahi semua materi yang tersedia untuk meningkatkan pengetahuanmu.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
        {loading && renderSkeletons()}
        {error && <p className="text-destructive col-span-full text-center">Gagal memuat materi: {error.message}</p>}
        {!loading && !materials?.length && <p className="col-span-full text-center">Belum ada materi yang tersedia.</p>}
        {materials?.map((material) => (
          <Card key={material.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{material.title}</CardTitle>
              <CardDescription>
                Kategori: {material.category || 'Umum'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground line-clamp-3">
                {material.textContent || 'Tidak ada deskripsi.'}
              </p>
            </CardContent>
            <CardFooter>
                <Button asChild className="w-full">
                    {/* The link will be updated later to a dynamic route */}
                    <Link href={`/dashboard/materi/${material.id}`}>
                        <BookOpen className="mr-2 h-4 w-4" />
                        Baca Selengkapnya
                    </Link>
                </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
