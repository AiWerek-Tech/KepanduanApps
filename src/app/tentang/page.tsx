import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent } from '@/components/ui/card';

export default function TentangPage() {
  const aboutBanner = PlaceHolderImages.find((img) => img.id === 'about-us-banner');

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative h-[400px] w-full flex items-center justify-center">
        {aboutBanner && (
          <Image
            src={aboutBanner.imageUrl}
            alt={aboutBanner.description}
            data-ai-hint={aboutBanner.imageHint}
            fill
            className="object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        <div className="relative container mx-auto px-4 md:px-6 text-center">
          <h1 className="text-4xl font-headline font-bold md:text-6xl text-card">Tentang Kepanduan Advent</h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-card/90">
            Membentuk karakter, iman, dan kepemimpinan melalui petualangan.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-24">
            <div className="space-y-4">
              <h2 className="text-3xl font-headline font-bold">Filosofi Kami</h2>
              <p className="text-muted-foreground">
                Kepanduan Advent adalah program pengembangan yang berpusat pada Kristus bagi kaum muda. Kami percaya bahwa setiap anak adalah anugerah dari Tuhan dan memiliki potensi tak terbatas. Misi kami adalah untuk memberdayakan kaum muda agar bertumbuh dalam hubungan yang penuh kasih dan pelayanan dengan Tuhan, keluarga mereka, dan komunitas mereka.
              </p>
              <p className="text-muted-foreground">
                Melalui kegiatan yang menyenangkan, menantang, dan relevan, kami bertujuan untuk menanamkan nilai-nilai integritas, rasa hormat, dan tanggung jawab. Kami mendorong kreativitas, pemikiran kritis, dan kecintaan belajar seumur hidup.
              </p>
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-headline font-bold">Tujuan Kami</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>Mengembangkan hubungan pribadi dengan Yesus Kristus.</li>
                <li>Membangun karakter yang kuat dan keterampilan kepemimpinan.</li>
                <li>Mendorong gaya hidup sehat dan aktif.</li>
                <li>Menumbuhkan apresiasi terhadap alam dan ciptaan Tuhan.</li>
                <li>Memberikan kesempatan untuk pelayanan dan penjangkauan masyarakat.</li>
                <li>Menciptakan lingkungan yang aman dan suportif bagi semua anggota.</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 md:mt-24">
            <Card className="shadow-lg">
              <CardContent className="p-8">
                <h3 className="text-2xl font-headline font-bold text-center">Kurikulum Berbasis Iman</h3>
                <p className="mt-4 text-center text-muted-foreground max-w-4xl mx-auto">
                  Kurikulum kami didasarkan pada kurikulum resmi **Adventurer Director’s Manual**, **Pathfinder Investiture Achievement**, dan **Master Guide Curriculum (SSD Adapted)**. Ini memastikan bahwa program kami selaras dengan standar global Gereja Masehi Advent Hari Ketujuh sambil memberikan pengalaman yang relevan secara lokal dan menarik.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
