'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { generateGreeting } from '@/ai/flows/greeting';
import { Sparkles } from 'lucide-react';

export default function TestAiPage() {
  const [name, setName] = useState('');
  const [greeting, setGreeting] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setGreeting('');
    setError('');

    try {
      const result = await generateGreeting({ name });
      setGreeting(result.greeting);
    } catch (e: any) {
      console.error(e);
      setError('Gagal menghasilkan sapaan. Periksa kembali Gemini API Key Anda di file .env dan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex justify-center items-start py-12">
      <Card className="w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Tes Integrasi AI</CardTitle>
            <CardDescription>
              Masukkan nama Anda untuk menguji apakah Gemini API sudah terintegrasi dengan baik.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nama</Label>
              <Input
                id="name"
                placeholder="Contoh: Budi"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>
            {greeting && (
              <div className="flex items-start gap-3 text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                <Sparkles className="h-4 w-4 mt-1 shrink-0 text-primary" />
                <p><span className="font-semibold text-foreground">Sapaan dari AI:</span> {greeting}</p>
              </div>
            )}
            {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                    {error}
                </div>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Menghasilkan...' : 'Tes API'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
