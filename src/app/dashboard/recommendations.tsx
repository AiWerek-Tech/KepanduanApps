import { recommendContent } from '@/ai/flows/content-recommendation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { mockUserAndContent } from '@/lib/data';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default async function Recommendations() {
  const recommendationsOutput = await recommendContent(mockUserAndContent);
  const { recommendations } = recommendationsOutput;

  if (!recommendations || recommendations.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p>Tidak ada rekomendasi saat ini. Teruslah belajar!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {recommendations.map((rec) => {
        const content = mockUserAndContent.availableContent.find(c => c.moduleId === rec.moduleId);
        if (!content) return null;

        return (
          <Card key={rec.moduleId} className="flex flex-col">
            <CardHeader>
              <CardTitle>{content.title}</CardTitle>
              <CardDescription>{content.category}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="flex items-start gap-3 text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                <Sparkles className="h-4 w-4 mt-1 shrink-0 text-primary" />
                <p><span className="font-semibold text-foreground">Alasan:</span> {rec.reason}</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full group">
                <Link href={`/dashboard/materi/${rec.moduleId}`}>
                  Mulai Belajar <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
