import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Play, Pause, Disc3, User } from "lucide-react";
import { usePlayer } from "@/context/PlayerContext";
import type { Album, Artist, Playlist, SongWithDetails } from "@shared/schema";

interface MusicCardProps {
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  href: string;
  type: "album" | "artist" | "playlist";
  songs?: SongWithDetails[];
}

export function MusicCard({ title, subtitle, imageUrl, href, type, songs }: MusicCardProps) {
  const { playSong, currentSong, isPlaying, togglePlay, queue } = usePlayer();

  const isCurrentlyPlaying = songs && songs.length > 0 && songs.some(s => s.id === currentSong?.id);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isCurrentlyPlaying) {
      togglePlay();
    } else if (songs && songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  return (
    <Link href={href}>
      <div 
        className="group p-4 rounded-lg bg-card/50 hover-elevate cursor-pointer transition-colors"
        data-testid={`card-${type}-${title.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <div className="relative mb-4">
          <div className={`aspect-square rounded-md overflow-hidden bg-muted ${type === 'artist' ? 'rounded-full' : ''}`}>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                {type === 'artist' ? (
                  <User className="w-12 h-12 text-muted-foreground" />
                ) : (
                  <Disc3 className="w-12 h-12 text-muted-foreground" />
                )}
              </div>
            )}
          </div>
          {songs && songs.length > 0 && (
            <Button
              size="icon"
              className="absolute bottom-2 right-2 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
              onClick={handlePlayClick}
              data-testid={`button-play-${type}-${title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {isCurrentlyPlaying && isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </Button>
          )}
        </div>
        <h3 className="font-semibold truncate" data-testid={`text-card-title-${title.toLowerCase().replace(/\s+/g, '-')}`}>
          {title}
        </h3>
        {subtitle && (
          <p className="text-sm text-muted-foreground truncate mt-1" data-testid={`text-card-subtitle-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {subtitle}
          </p>
        )}
      </div>
    </Link>
  );
}

interface QuickPlayCardProps {
  title: string;
  imageUrl?: string | null;
  href: string;
  songs?: SongWithDetails[];
}

export function QuickPlayCard({ title, imageUrl, href, songs }: QuickPlayCardProps) {
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const isCurrentlyPlaying = songs && songs.length > 0 && songs.some(s => s.id === currentSong?.id);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isCurrentlyPlaying) {
      togglePlay();
    } else if (songs && songs.length > 0) {
      playSong(songs[0], songs);
    }
  };

  return (
    <Link href={href}>
      <div
        className="group flex items-center gap-3 bg-accent/30 rounded-md overflow-hidden hover-elevate cursor-pointer"
        data-testid={`quick-play-${title.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <div className="w-16 h-16 flex-shrink-0 bg-muted">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
              <Disc3 className="w-6 h-6 text-muted-foreground" />
            </div>
          )}
        </div>
        <p className="font-semibold flex-1 truncate pr-2">{title}</p>
        {songs && songs.length > 0 && (
          <Button
            size="icon"
            className="mr-3 w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handlePlayClick}
          >
            {isCurrentlyPlaying && isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </Button>
        )}
      </div>
    </Link>
  );
}
