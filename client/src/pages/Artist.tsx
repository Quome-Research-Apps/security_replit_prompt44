import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { MusicCard } from "@/components/MusicCard";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, Shuffle, Check, UserPlus, User } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ArtistWithDetails, SongWithDetails, Album, Artist as ArtistType } from "@shared/schema";

interface ArtistData {
  artist: ArtistType;
  topSongs: SongWithDetails[];
  albums: (Album & { artist: ArtistType; songs: SongWithDetails[] })[];
  isFollowing: boolean;
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

export default function ArtistPage() {
  const [, params] = useRoute("/artist/:id");
  const artistId = params?.id;
  const { isAuthenticated } = useAuth();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const { data, isLoading } = useQuery<ArtistData>({
    queryKey: ["/api/artists", artistId],
    enabled: !!artistId,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (data?.isFollowing) {
        await apiRequest("DELETE", `/api/artists/${artistId}/follow`);
      } else {
        await apiRequest("POST", `/api/artists/${artistId}/follow`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/artists", artistId] });
    },
  });

  if (isLoading) {
    return <ArtistLoading />;
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Artist not found</p>
      </div>
    );
  }

  const { artist, topSongs, albums, isFollowing } = data;
  const isCurrentlyPlaying = topSongs.some((s) => s.id === currentSong?.id) && isPlaying;

  const handlePlay = () => {
    if (isCurrentlyPlaying) {
      togglePlay();
    } else if (topSongs.length > 0) {
      playSong(topSongs[0], topSongs);
    }
  };

  const handleShuffle = () => {
    if (topSongs.length > 0) {
      const shuffled = [...topSongs].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    }
  };

  return (
    <div className="pb-28">
      {/* Header */}
      <div className="relative h-80">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/30 via-primary/10 to-background" />
        {artist.imageUrl && (
          <img
            src={artist.imageUrl}
            alt={artist.name}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          {artist.verified && (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded-full bg-chart-4 flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
              <span className="text-sm">Verified Artist</span>
            </div>
          )}
          <h1 className="text-5xl md:text-7xl font-bold mb-4" data-testid="text-artist-name">
            {artist.name}
          </h1>
          <p className="text-muted-foreground" data-testid="text-monthly-listeners">
            {formatNumber(artist.monthlyListeners || 0)} monthly listeners
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 px-6 py-6">
        <Button
          size="lg"
          className="w-14 h-14 rounded-full"
          onClick={handlePlay}
          data-testid="button-play-artist"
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
          data-testid="button-shuffle-artist"
        >
          <Shuffle className="w-6 h-6" />
        </Button>
        {isAuthenticated && (
          <Button
            variant={isFollowing ? "secondary" : "outline"}
            onClick={() => followMutation.mutate()}
            disabled={followMutation.isPending}
            data-testid="button-follow-artist"
          >
            {isFollowing ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Following
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 mr-2" />
                Follow
              </>
            )}
          </Button>
        )}
      </div>

      {/* Popular songs */}
      {topSongs.length > 0 && (
        <section className="px-6 mb-8">
          <h2 className="text-xl font-bold mb-4" data-testid="text-popular">Popular</h2>
          <div className="space-y-1">
            {topSongs.slice(0, 5).map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                queue={topSongs}
                showAlbum={true}
              />
            ))}
          </div>
        </section>
      )}

      {/* Discography */}
      {albums.length > 0 && (
        <section className="px-6 mb-8">
          <h2 className="text-xl font-bold mb-4" data-testid="text-discography">Discography</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {albums.map((album) => (
              <MusicCard
                key={album.id}
                title={album.title}
                subtitle={`${album.releaseYear || ''} ${album.albumType || 'Album'}`}
                imageUrl={album.imageUrl}
                href={`/album/${album.id}`}
                type="album"
                songs={album.songs}
              />
            ))}
          </div>
        </section>
      )}

      {/* About */}
      {artist.bio && (
        <section className="px-6 mb-8">
          <h2 className="text-xl font-bold mb-4">About</h2>
          <div className="flex gap-6">
            {artist.imageUrl && (
              <img
                src={artist.imageUrl}
                alt={artist.name}
                className="w-40 h-40 rounded-full object-cover"
              />
            )}
            <div className="flex-1">
              <p className="text-muted-foreground leading-relaxed">{artist.bio}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ArtistLoading() {
  return (
    <div className="pb-28">
      <div className="h-80 bg-gradient-to-b from-muted/30 to-background relative">
        <div className="absolute bottom-6 left-6">
          <Skeleton className="h-12 w-64 mb-4" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="flex items-center gap-4 px-6 py-6">
        <Skeleton className="w-14 h-14 rounded-full" />
        <Skeleton className="w-9 h-9" />
        <Skeleton className="w-24 h-9" />
      </div>
      <div className="px-6 space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    </div>
  );
}
