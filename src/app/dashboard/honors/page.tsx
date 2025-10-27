
'use client';
import { useCollection } from '@/firebase';
import type { Honor } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { PawPrint, Sprout, HeartHandshake, Wrench, Church, Palette, BrainCircuit } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';

const categoryDetails: { [key in Honor['category']]: { icon: React.ElementType, color: string } } = {
  'ADRA': { icon: HeartHandshake, color: 'bg-red-100 text-red-800' },
  'Outdoor Industries': { icon: Sprout, color: 'bg-green-100 text-green-800' },
  'Vocational': { icon: Wrench, color: 'bg-blue-100 text-blue-800' },
  'Animal Husbandry': { icon: PawPrint, color: 'bg-yellow-100 text-yellow-800' },
  'Spiritual': { icon: Church, color: 'bg-purple-100 text-purple-800' },
  'Arts & Crafts': { icon: Palette, color: 'bg-orange-100 text-orange-800' },
  'Health & Science': { icon: BrainCircuit, color: 'bg-cyan-100 text-cyan-800' },
};

export default function HonorsPage() {
  const { data: honors, loading, error } = useCollection<Honor>('honors');

  const groupedHonors = useMemo(() => {
    if (!honors) return {};
    return honors.reduce((acc, honor) => {
      const { category } = honor;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(honor);
      return acc;
    }, {} as { [key in Honor['category']]?: Honor[] });
  }, [honors]);

  const renderSkeletons = () => (
    <div className="space-y-12">
      {Array.from({ length: 3 }).map((_, i) => (
        <section key={i}>
          <Skeleton className="h-10 w-1/3 mb-6" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, j) => (
              <Card key={j}><CardContent className="p-4"><Skeleton className="h-6 w-full" /></CardContent></Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );

  return (
    <div className="container py-12 md:py-24">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Kepahaman (Honors)</h1>
        <p className="text-lg text-muted-foreground">
          Jelajahi berbagai lencana keahlian yang bisa kamu dapatkan.
        </p>
      </div>

      {loading && renderSkeletons()}
      {error && <p className="text-destructive text-center">Gagal memuat data kepahaman: {error.message}</p>}
      
      {!loading && !honors?.length && (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            Belum ada data kepahaman yang tersedia.
          </CardContent>
        </Card>
      )}

      <div className="space-y-12">
        {Object.entries(groupedHonors).map(([category, categoryHonors]) => {
          const details = categoryDetails[category as Honor['category']];
          if (!details) return null;
          const Icon = details.icon;

          return (
            <section key={category}>
              <div className="flex items-center gap-4 mb-6">
                  <div className={`p-3 rounded-full ${details.color}`}>
                      <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="text-3xl font-headline font-bold">{category}</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {categoryHonors?.map((honor) => (
                  <Card key={honor.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center justify-center h-full">
                      <p className="font-semibold text-center">{honor.name}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
