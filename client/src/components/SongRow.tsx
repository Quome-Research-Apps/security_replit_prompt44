import { usePlayer } from "@/context/PlayerContext";
import { Button } from "@/components/ui/button";
import { Play, Pause, MoreHorizontal, Heart, Clock } from "lucide-react";
import type { SongWithDetails } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SongRowProps {
  song: SongWithDetails;
  index: number;
  queue?: SongWithDetails[];
  showAlbum?: boolean;
  isLiked?: boolean;
  onLike?: () => void;
  onAddToPlaylist?: () => void;
  onAddToQueue?: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function SongRow({
  song,
  index,
  queue,
  showAlbum = true,
  isLiked = false,
  onLike,
  onAddToPlaylist,
  onAddToQueue,
}: SongRowProps) {
  const { currentSong, isPlaying, playSong, togglePlay, addToQueue } = usePlayer();
  const isCurrentSong = currentSong?.id === song.id;

  const handlePlay = () => {
    if (isCurrentSong) {
      togglePlay();
    } else {
      playSong(song, queue);
    }
  };

  const handleAddToQueue = () => {
    if (onAddToQueue) {
      onAddToQueue();
    } else {
      addToQueue(song);
    }
  };

  return (
    <div
      className={`group grid items-center gap-4 px-4 py-2 rounded-md hover-elevate cursor-pointer ${
        isCurrentSong ? "bg-accent/50" : ""
      }`}
      style={{
        gridTemplateColumns: showAlbum
          ? "32px minmax(200px, 1fr) minmax(150px, 1fr) 80px 60px"
          : "32px minmax(200px, 1fr) 80px 60px",
      }}
      onClick={handlePlay}
      data-testid={`song-row-${song.id}`}
    >
      {/* Track number / play button */}
      <div className="flex items-center justify-center w-8">
        <span
          className={`text-sm tabular-nums group-hover:hidden ${
            isCurrentSong ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {isCurrentSong && isPlaying ? (
            <div className="flex items-center gap-0.5">
              <span className="w-0.5 h-3 bg-primary animate-pulse" />
              <span className="w-0.5 h-4 bg-primary animate-pulse delay-75" />
              <span className="w-0.5 h-2 bg-primary animate-pulse delay-150" />
            </div>
          ) : (
            index + 1
          )}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="hidden group-hover:flex h-8 w-8"
          onClick={(e) => {
            e.stopPropagation();
            handlePlay();
          }}
          data-testid={`button-play-song-${song.id}`}
        >
          {isCurrentSong && isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Song title and artist */}
      <div className="flex items-center gap-3 min-w-0">
        {song.album?.imageUrl && (
          <img
            src={song.album.imageUrl}
            alt={song.album.title}
            className="w-10 h-10 rounded object-cover"
          />
        )}
        <div className="min-w-0">
          <p
            className={`font-medium truncate ${
              isCurrentSong ? "text-primary" : ""
            }`}
            data-testid={`text-song-title-${song.id}`}
          >
            {song.title}
          </p>
          <p className="text-sm text-muted-foreground truncate" data-testid={`text-song-artist-${song.id}`}>
            {song.isExplicit && (
              <span className="inline-flex items-center justify-center w-4 h-4 mr-1 text-[10px] font-bold bg-muted-foreground/20 rounded-sm">
                E
              </span>
            )}
            {song.artist.name}
          </p>
        </div>
      </div>

      {/* Album */}
      {showAlbum && (
        <p className="text-sm text-muted-foreground truncate" data-testid={`text-song-album-${song.id}`}>
          {song.album?.title || "Single"}
        </p>
      )}

      {/* Like button */}
      <div className="flex items-center justify-center">
        <Button
          variant="ghost"
          size="icon"
          className={`opacity-0 group-hover:opacity-100 transition-opacity ${
            isLiked ? "text-primary opacity-100" : ""
          }`}
          onClick={(e) => {
            e.stopPropagation();
            onLike?.();
          }}
          data-testid={`button-like-${song.id}`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
        </Button>
      </div>

      {/* Duration and menu */}
      <div className="flex items-center justify-end gap-2">
        <span className="text-sm text-muted-foreground tabular-nums" data-testid={`text-song-duration-${song.id}`}>
          {formatDuration(song.duration)}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
              onClick={(e) => e.stopPropagation()}
              data-testid={`button-song-menu-${song.id}`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleAddToQueue} data-testid={`menu-add-to-queue-${song.id}`}>
              Add to queue
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onAddToPlaylist} data-testid={`menu-add-to-playlist-${song.id}`}>
              Add to playlist
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function SongRowHeader({ showAlbum = true }: { showAlbum?: boolean }) {
  return (
    <div
      className="grid items-center gap-4 px-4 py-2 border-b border-border text-muted-foreground text-sm"
      style={{
        gridTemplateColumns: showAlbum
          ? "32px minmax(200px, 1fr) minmax(150px, 1fr) 80px 60px"
          : "32px minmax(200px, 1fr) 80px 60px",
      }}
    >
      <span className="text-center">#</span>
      <span>Title</span>
      {showAlbum && <span>Album</span>}
      <span className="text-center">
        <Heart className="w-4 h-4 mx-auto" />
      </span>
      <span className="text-right">
        <Clock className="w-4 h-4 inline" />
      </span>
    </div>
  );
}
