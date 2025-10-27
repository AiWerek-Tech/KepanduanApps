
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PawPrint, Sprout, HeartHandshake, Wrench } from 'lucide-react';

const honorCategories = [
  { id: 'adra', name: 'ADRA', icon: HeartHandshake, color: 'bg-red-100 text-red-800' },
  { id: 'outdoor', name: 'Outdoor Industries', icon: Sprout, color: 'bg-green-100 text-green-800' },
  { id: 'vocational', name: 'Vocational', icon: Wrench, color: 'bg-blue-100 text-blue-800' },
  { id: 'animal', name: 'Animal Husbandry', icon: PawPrint, color: 'bg-yellow-100 text-yellow-800' },
];

const honors = [
  { name: 'Kucing', category: 'Animal Husbandry' },
  { name: 'Anjing', category: 'Animal Husbandry' },
  { name: 'Pertolongan Pertama', category: 'ADRA' },
  { name: 'Berkemah', category: 'Outdoor Industries' },
  { name: 'Simpul', category: 'Outdoor Industries' },
  { name: 'Mekanik', category: 'Vocational' },
  { name: 'Memasak', category: 'Vocational' },
];

export default function HonorsPage() {
  return (
    <div className="container py-12 md:py-24">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Kepahaman (Honors)</h1>
        <p className="text-lg text-muted-foreground">
          Jelajahi berbagai lencana keahlian yang bisa kamu dapatkan.
        </p>
      </div>

      {honorCategories.map((category) => {
        const categoryHonors = honors.filter(h => h.category === category.name);
        const Icon = category.icon;
        return (
          <section key={category.id} className="mb-12">
            <div className="flex items-center gap-4 mb-6">
                <div className={`p-3 rounded-full ${category.color}`}>
                    <Icon className="h-6 w-6" />
                </div>
                <h2 className="text-3xl font-headline font-bold">{category.name}</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {categoryHonors.map((honor) => (
                <Card key={honor.name} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center justify-center">
                    <p className="font-semibold text-center">{honor.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
