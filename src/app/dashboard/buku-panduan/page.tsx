
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Download } from 'lucide-react';

// NOTE: These IDs are placeholders. Replace them with your actual Google Drive file IDs.
const guideBooks = [
  { id: 'adv-manual', title: "Adventurer Director's Manual", fileId: '1-a-b-c-d-e' },
  { id: 'path-investiture', title: 'Pathfinder Investiture Achievement', fileId: '1-f-g-h-i-j' },
  { id: 'mg-curriculum', title: 'Master Guide Curriculum (SSD Adapted)', fileId: '1-k-l-m-n-o' },
];

const getGoogleDriveViewUrl = (fileId: string) => `https://drive.google.com/file/d/${fileId}/view`;

export default function BukuPanduanPage() {
  return (
    <div className="container py-12 md:py-24">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Buku Panduan</h1>
        <p className="text-lg text-muted-foreground">
          Sumber daya dan kurikulum resmi untuk setiap jenjang.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
        {guideBooks.map((book) => (
          <Card key={book.id}>
            <CardHeader>
              <CardTitle>{book.title}</CardTitle>
              <CardDescription>Kurikulum Resmi</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Dokumen ini berisi panduan lengkap untuk pembina. Klik untuk melihat atau mengunduh.
              </p>
              <Button asChild className="w-full">
                <Link href={getGoogleDriveViewUrl(book.fileId)} target="_blank" rel="noopener noreferrer">
                  <Download className="mr-2 h-4 w-4" />
                  Lihat Panduan
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
       <p className="text-center text-sm text-muted-foreground pt-8">
          Tautan di atas adalah placeholder. Ganti File ID di kode untuk menautkan ke file Anda.
        </p>
    </div>
  );
}
