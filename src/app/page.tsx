import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Shield,
  Compass,
  BookUser,
  UserCheck,
  BarChart3,
  WifiOff,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { classes, features } from '@/lib/data';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-background');

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <section className="relative w-full pt-12 md:pt-24 lg:pt-32">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                  Selamat Datang di Adventurer's Compass
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Platform digital interaktif untuk pembelajaran dan pelatihan kelas Adventurer, Pathfinder, dan Master Guide.
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Button asChild size="lg" className="group">
                  <Link href="/register">
                    Mulai Petualangan <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/tentang">
                    Pelajari Lebih
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[400px] lg:max-w-none">
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  data-ai-hint={heroImage.imageHint}
                  width={600}
                  height={400}
                  className="rounded-2xl object-cover shadow-2xl lg:h-[400px]"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="classes" className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl">Jelajahi Kelas Kami</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Tiga jenjang pembelajaran yang dirancang untuk setiap tahap pertumbuhan spiritual dan kepemimpinan Anda.
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl items-start gap-6 py-12 sm:grid-cols-2 md:grid-cols-3 lg:gap-12">
            {classes.map((c) => {
              const classImage = PlaceHolderImages.find((img) => img.id === c.imageId);
              return (
                <Card key={c.id} className="transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl">
                  <CardHeader className="p-0">
                    {classImage && (
                      <Image
                        src={classImage.imageUrl}
                        alt={classImage.description}
                        data-ai-hint={classImage.imageHint}
                        width={600}
                        height={400}
                        className="rounded-t-2xl object-cover"
                      />
                    )}
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="rounded-full bg-primary/10 p-3 text-primary">
                        {c.id === 'adventurer' && <Shield />}
                        {c.id === 'pathfinder' && <Compass />}
                        {c.id === 'master-guide' && <BookUser />}
                      </div>
                      <CardTitle className="font-headline text-2xl">{c.name}</CardTitle>
                    </div>
                    <CardDescription className="mt-4">{c.description}</CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl">Fitur Unggulan</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Alat modern untuk mendukung perjalanan kepanduan Anda.
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-sm gap-8 pt-12 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex flex-col items-center text-center">
                  <div className="mb-4 rounded-full bg-primary p-4 text-primary-foreground">
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold font-headline">{feature.title}</h3>
                  <p className="mt-1 text-muted-foreground">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
