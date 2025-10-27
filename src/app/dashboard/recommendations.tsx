'use client';

import { recommendContent, type RecommendContentInput, type RecommendContentOutput } from '@/ai/flows/content-recommendation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useCollection, useDoc, useUser } from '@/firebase';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import type { Material, UserProfile } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

function RecommendationSkeleton() {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="flex flex-col">
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <Skeleton className="h-16 w-full" />
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-10 w-full" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    )
}


export default function Recommendations() {
  const { user, loading: userLoading } = useUser();
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(user ? `users/${user.uid}` : undefined);
  const { data: materials, loading: materialsLoading } = useCollection<Material>('materials');
  
  const [recommendationsOutput, setRecommendationsOutput] = useState<RecommendContentOutput | null>(null);
  const [loadingRecommendations, setLoadingRecommendations] = useState(true);

  useEffect(() => {
    async function fetchRecommendations() {
      if (!userProfile || !materials || materials.length === 0) {
        setLoadingRecommendations(false);
        return;
      }

      // Ensure user role is one of the allowed enum values for the AI flow
      const validRoles = ['Adventurer', 'Pathfinder', 'Master Guide'];
      const userRoleForAI = (userProfile.appRole && validRoles.includes(userProfile.appRole)) 
        ? userProfile.appRole as 'Adventurer' | 'Pathfinder' | 'Master Guide' 
        : 'Adventurer';

      const input: RecommendContentInput = {
        userProfile: {
          userId: userProfile.uid,
          // Placeholder for interests and progress, as these are not yet in the user profile
          interests: ['Nature Study', 'Spiritual Discovery', 'Outdoor Living'],
          progress: { 'module-id': 50 },
          role: userRoleForAI,
        },
        availableContent: materials.map(m => ({
          moduleId: m.id,
          title: m.title,
          description: m.textContent || '',
          category: m.category || 'General',
          classType: m.classLevel || 'General',
        })),
        numberOfRecommendations: 3,
      };

      try {
        const result = await recommendContent(input);
        setRecommendationsOutput(result);
      } catch (error) {
        console.error("Failed to fetch AI recommendations:", error);
        setRecommendationsOutput(null); // Clear recommendations on error
      } finally {
        setLoadingRecommendations(false);
      }
    }

    if (!profileLoading && !materialsLoading) {
      fetchRecommendations();
    }
  }, [userProfile, materials, profileLoading, materialsLoading]);

  const isLoading = userLoading || profileLoading || materialsLoading || loadingRecommendations;

  if (isLoading) {
    return <RecommendationSkeleton />;
  }

  if (!recommendationsOutput || recommendationsOutput.recommendations.length === 0) {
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
      {recommendationsOutput.recommendations.map((rec) => {
        const content = materials?.find(c => c.id === rec.moduleId);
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
