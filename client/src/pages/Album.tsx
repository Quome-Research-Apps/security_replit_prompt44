import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, Pause, Shuffle, Heart, MoreHorizontal, Disc3 } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import type { AlbumWithDetails, SongWithDetails, Album as AlbumType, Artist } from "@shared/schema";

interface AlbumData {
  album: AlbumType & { artist: Artist };
  songs: SongWithDetails[];
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours} hr ${mins} min`;
  }
  return `${mins} min`;
}

export default function AlbumPage() {
  const [, params] = useRoute("/album/:id");
  const albumId = params?.id;
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const { data, isLoading } = useQuery<AlbumData>({
    queryKey: ["/api/albums", albumId],
    enabled: !!albumId,
  });

  if (isLoading) {
    return <AlbumLoading />;
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Album not found</p>
      </div>
    );
  }

  const { album, songs } = data;
  const totalDuration = songs.reduce((acc, song) => acc + song.duration, 0);
  const isCurrentlyPlaying = songs.some((s) => s.id === currentSong?.id) && isPlaying;

  const handlePlay = () => {
    if (isCurrentlyPlaying) {
      togglePlay();
    } else if (songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  const handleShuffle = () => {
    if (songs.length > 0) {
      const shuffled = [...songs].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    }
  };

  return (
    <div className="pb-28">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-b from-muted/30 to-background">
        <div className="w-48 h-48 md:w-56 md:h-56 flex-shrink-0 rounded-lg overflow-hidden shadow-xl">
          {album.imageUrl ? (
            <img
              src={album.imageUrl}
              alt={album.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
              <Disc3 className="w-16 h-16 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-sm font-medium mb-1 capitalize" data-testid="text-album-type">
            {album.albumType || "Album"}
          </p>
          <h1 className="text-4xl md:text-6xl font-bold mb-4" data-testid="text-album-title">
            {album.title}
          </h1>
          <div className="flex items-center gap-2 text-sm">
            {album.artist.imageUrl && (
              <img
                src={album.artist.imageUrl}
                alt={album.artist.name}
                className="w-6 h-6 rounded-full"
              />
            )}
            <Link href={`/artist/${album.artist.id}`}>
              <span className="font-semibold hover:underline cursor-pointer" data-testid="link-album-artist">
                {album.artist.name}
              </span>
            </Link>
            {album.releaseYear && (
              <>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground" data-testid="text-album-year">{album.releaseYear}</span>
              </>
            )}
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground" data-testid="text-album-stats">
              {songs.length} songs, {formatDuration(totalDuration)}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 px-6 py-4">
        <Button
          size="lg"
          className="w-14 h-14 rounded-full"
          onClick={handlePlay}
          data-testid="button-play-album"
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
          data-testid="button-shuffle-album"
        >
          <Shuffle className="w-6 h-6" />
        </Button>
        <Button variant="ghost" size="icon" data-testid="button-like-album">
          <Heart className="w-6 h-6" />
        </Button>
        <Button variant="ghost" size="icon" data-testid="button-album-menu">
          <MoreHorizontal className="w-6 h-6" />
        </Button>
      </div>

      {/* Track list */}
      <div className="px-6">
        <SongRowHeader showAlbum={false} />
        <div className="space-y-1">
          {songs.map((song, index) => (
            <SongRow
              key={song.id}
              song={song}
              index={index}
              queue={songs}
              showAlbum={false}
            />
          ))}
        </div>
      </div>

      {/* Album info */}
      <div className="px-6 mt-8 text-sm text-muted-foreground">
        {album.releaseYear && <p>{album.releaseYear}</p>}
      </div>
    </div>
  );
}

function AlbumLoading() {
  return (
    <div className="pb-28">
      <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-b from-muted/30 to-background">
        <Skeleton className="w-48 h-48 md:w-56 md:h-56 rounded-lg" />
        <div className="flex flex-col justify-end space-y-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <div className="flex items-center gap-4 px-6 py-4">
        <Skeleton className="w-14 h-14 rounded-full" />
        <Skeleton className="w-9 h-9" />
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
