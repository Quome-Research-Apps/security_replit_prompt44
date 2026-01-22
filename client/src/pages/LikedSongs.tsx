import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, Pause, Shuffle, Heart } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/hooks/use-auth";
import type { SongWithDetails } from "@shared/schema";

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours} hr ${mins} min`;
  }
  return `${mins} min`;
}

export default function LikedSongs() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const { data: songs, isLoading } = useQuery<SongWithDetails[]>({
    queryKey: ["/api/liked-songs"],
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return <LikedSongsLoading />;
  }

  if (!isAuthenticated) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
        <Heart className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Sign in to see liked songs</h2>
        <p className="text-muted-foreground mb-6">
          Save songs you love and access them anytime.
        </p>
        <a href="/api/login">
          <Button>Log in</Button>
        </a>
      </div>
    );
  }

  const totalDuration = songs?.reduce((acc, song) => acc + song.duration, 0) || 0;
  const isCurrentlyPlaying = songs?.some((s) => s.id === currentSong?.id) && isPlaying;

  const handlePlay = () => {
    if (isCurrentlyPlaying) {
      togglePlay();
    } else if (songs && songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  const handleShuffle = () => {
    if (songs && songs.length > 0) {
      const shuffled = [...songs].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    }
  };

  return (
    <div className="pb-28">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-b from-primary/20 via-chart-2/10 to-background">
        <div className="w-48 h-48 md:w-56 md:h-56 flex-shrink-0 rounded-lg bg-gradient-to-br from-primary/50 to-chart-2/50 flex items-center justify-center shadow-xl">
          <Heart className="w-20 h-20 text-foreground" />
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-sm font-medium mb-1">Playlist</p>
          <h1 className="text-4xl md:text-6xl font-bold mb-4" data-testid="text-liked-songs">
            Liked Songs
          </h1>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">{user?.firstName || "You"}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground" data-testid="text-liked-stats">
              {songs?.length || 0} songs, {formatDuration(totalDuration)}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      {songs && songs.length > 0 && (
        <div className="flex items-center gap-4 px-6 py-4">
          <Button
            size="lg"
            className="w-14 h-14 rounded-full"
            onClick={handlePlay}
            data-testid="button-play-liked"
          >
            {isCurrentlyPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-1" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleShuffle}
            data-testid="button-shuffle-liked"
          >
            <Shuffle className="w-6 h-6" />
          </Button>
        </div>
      )}

      {/* Track list */}
      {songs && songs.length > 0 ? (
        <div className="px-6">
          <SongRowHeader />
          <div className="space-y-1">
            {songs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                queue={songs}
                isLiked={true}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="px-6 py-12 text-center">
          <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Songs you like will appear here</h2>
          <p className="text-muted-foreground">
            Save songs by tapping the heart icon.
          </p>
        </div>
      )}
    </div>
  );
}

function LikedSongsLoading() {
  return (
    <div className="pb-28">
      <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-b from-primary/20 to-background">
        <Skeleton className="w-48 h-48 md:w-56 md:h-56 rounded-lg" />
        <div className="flex flex-col justify-end space-y-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="flex items-center gap-4 px-6 py-4">
        <Skeleton className="w-14 h-14 rounded-full" />
        <Skeleton className="w-9 h-9" />
      </div>
      <div className="px-6 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    </div>
  );
}
