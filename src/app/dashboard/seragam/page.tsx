
'use client';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const uniformGuides = [
  { 
    id: 'adventurer', 
    title: 'Seragam Adventurer', 
    description: 'Panduan seragam resmi untuk kelas Adventurer, termasuk atribut dan penempatannya.',
    imageId: 'adventurer-uniform-placeholder',
  },
  { 
    id: 'pathfinder', 
    title: 'Seragam Pathfinder', 
    description: 'Detail seragam dan atribut untuk seluruh kelas di jenjang Pathfinder.',
    imageId: 'pathfinder-uniform-placeholder',
  },
  { 
    id: 'master-guide', 
    title: 'Seragam Master Guide', 
    description: 'Panduan lengkap seragam untuk Master Guide dan Calon Master Guide (CMG).',
    imageId: 'master-guide-uniform-placeholder',
  },
];


export default function SeragamPage() {
  return (
    <div className="container py-12 md:py-24">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Panduan Seragam</h1>
        <p className="text-lg text-muted-foreground">
          Kenali atribut dan standar pakaian untuk setiap jenjang kepanduan.
        </p>
      </div>
      <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3 max-w-6xl mx-auto">
        {uniformGuides.map((guide) => {
          const image = PlaceHolderImages.find(img => img.id === guide.imageId);
          if (!image) return null;

          return (
            <Card key={guide.id}>
              <CardHeader className="p-0">
                 <Image
                  src={image.imageUrl}
                  alt={guide.title}
                  data-ai-hint={image.imageHint}
                  width={600}
                  height={400}
                  className="rounded-t-lg object-cover"
                />
              </CardHeader>
              <CardContent className="p-6">
                <CardTitle className="font-headline text-2xl mb-2">{guide.title}</CardTitle>
                <p className="text-muted-foreground">{guide.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
