
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle, PauseCircle } from 'lucide-react';
import { useState } from 'react';

const marsSongs = [
  { id: 'adventurer', title: 'Mars Adventurer', fileId: 'ADVENTURER_SONG_ID' },
  { id: 'pathfinder', title: 'Mars Pathfinder', fileId: 'PATHFINDER_SONG_ID' },
];

export default function MarsPage() {
  const [nowPlaying, setNowPlaying] = useState<string | null>(null);

  const togglePlay = (songId: string) => {
    // Placeholder function for audio playback logic
    if (nowPlaying === songId) {
      setNowPlaying(null); // Pause
    } else {
      setNowPlaying(songId); // Play
    }
  };

  return (
    <div className="container py-12 md:py-24">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-4xl font-headline font-bold">Mars Kepanduan</h1>
        <p className="text-lg text-muted-foreground">
          Dengarkan lagu-lagu semangat kepanduan kita.
        </p>
      </div>
      <div className="max-w-2xl mx-auto space-y-6">
        {marsSongs.map((song) => (
          <Card key={song.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-medium">{song.title}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => togglePlay(song.id)}>
                {nowPlaying === song.id ? <PauseCircle className="h-6 w-6" /> : <PlayCircle className="h-6 w-6" />}
              </Button>
            </CardHeader>
            <CardContent>
              {nowPlaying === song.id && (
                <div className="mt-2">
                  <p className="text-sm text-muted-foreground">Memainkan {song.title}... (Fungsi audio player akan diimplementasikan)</p>
                  {/* Audio player component will go here */}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        <p className="text-center text-sm text-muted-foreground pt-4">
          Integrasi dengan Google Drive untuk memutar audio akan ditambahkan pada tahap berikutnya.
        </p>
      </div>
    </div>
  );
}
