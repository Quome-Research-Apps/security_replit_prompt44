import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { MusicCard } from "@/components/MusicCard";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusSquare, Heart, Music2 } from "lucide-react";
import type { Playlist, SongWithDetails } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

interface LibraryData {
  playlists: (Playlist & { songs: SongWithDetails[] })[];
  likedSongsCount: number;
}

export default function Library() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data, isLoading } = useQuery<LibraryData>({
    queryKey: ["/api/library"],
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return <LibraryLoading />;
  }

  if (!isAuthenticated) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-6">
          <Music2 className="w-12 h-12 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Sign in to see your library</h2>
        <p className="text-muted-foreground mb-6 text-center max-w-md">
          Create playlists, save your favorite songs, and access your music anywhere.
        </p>
        <a href="/api/login">
          <Button data-testid="button-login-library">Log in</Button>
        </a>
      </div>
    );
  }

  return (
    <div className="p-6 pb-28">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold" data-testid="text-your-library">Your Library</h1>
        <Link href="/playlist/create">
          <Button variant="ghost" size="icon" data-testid="button-create-playlist">
            <PlusSquare className="w-5 h-5" />
          </Button>
        </Link>
      </div>

      {/* Liked Songs card */}
      <Link href="/liked">
        <div 
          className="flex items-center gap-4 p-4 mb-6 rounded-lg bg-gradient-to-br from-primary/30 to-primary/10 hover-elevate cursor-pointer"
          data-testid="card-liked-songs"
        >
          <div className="w-16 h-16 rounded bg-gradient-to-br from-primary/50 to-chart-2/50 flex items-center justify-center">
            <Heart className="w-8 h-8 text-foreground" />
          </div>
          <div>
            <p className="font-semibold">Liked Songs</p>
            <p className="text-sm text-muted-foreground">
              {data?.likedSongsCount || 0} songs
            </p>
          </div>
        </div>
      </Link>

      {/* Playlists */}
      {data?.playlists && data.playlists.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {data.playlists.map((playlist) => (
            <MusicCard
              key={playlist.id}
              title={playlist.name}
              subtitle={`${playlist.songs?.length || 0} songs`}
              imageUrl={playlist.imageUrl}
              href={`/playlist/${playlist.id}`}
              type="playlist"
              songs={playlist.songs}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No playlists yet</p>
          <Link href="/playlist/create">
            <Button data-testid="button-create-first-playlist">Create your first playlist</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function LibraryLoading() {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-9 w-9" />
      </div>
      <Skeleton className="h-24 w-full rounded-lg mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square rounded-md" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
