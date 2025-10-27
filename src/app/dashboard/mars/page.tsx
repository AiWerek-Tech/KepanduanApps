
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle, PauseCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

// NOTE: These IDs are placeholders. Replace them with your actual Google Drive file IDs.
// Make sure the files are publicly accessible for streaming.
const marsSongs = [
  { id: 'adventurer', title: 'Mars Adventurer', fileId: '1-p-q-r-s-t' },
  { id: 'pathfinder', title: 'Mars Pathfinder', fileId: '1-u-v-w-x-y' },
];

const getGoogleDriveAudioStreamUrl = (fileId: string) => `https://docs.google.com/uc?export=download&id=${fileId}`;

export default function MarsPage() {
  const [nowPlaying, setNowPlaying] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Cleanup audio element on component unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const togglePlay = (songId: string, fileId: string) => {
    if (nowPlaying === songId) {
      // Pause the current song
      audioRef.current?.pause();
      setNowPlaying(null);
    } else {
      // Stop the previous song if a different one is playing
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      // Create and play the new song
      audioRef.current = new Audio(getGoogleDriveAudioStreamUrl(fileId));
      audioRef.current.play().catch(error => {
        console.error("Audio playback failed:", error);
        // You could show a toast here to inform the user
      });
      audioRef.current.onended = () => setNowPlaying(null); // Reset when song finishes
      setNowPlaying(songId);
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
              <Button variant="ghost" size="icon" onClick={() => togglePlay(song.id, song.fileId)}>
                {nowPlaying === song.id ? <PauseCircle className="h-6 w-6" /> : <PlayCircle className="h-6 w-6" />}
              </Button>
            </CardHeader>
             {nowPlaying === song.id && (
                <CardContent>
                    <div className="mt-2">
                        <p className="text-sm text-muted-foreground">Memainkan {song.title}...</p>
                    </div>
                </CardContent>
             )}
          </Card>
        ))}
        <p className="text-center text-sm text-muted-foreground pt-4">
          Pastikan file audio di Google Drive Anda dapat diakses publik untuk pemutaran.
        </p>
      </div>
    </div>
  );
}
