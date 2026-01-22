import { usePlayer } from "@/context/PlayerContext";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Shuffle, 
  Repeat, 
  Repeat1,
  Heart,
  ListMusic,
  Crown,
  Radio
} from "lucide-react";
import { Link } from "wouter";

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function MusicPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffled,
    repeatMode,
    togglePlay,
    nextSong,
    prevSong,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    isAdPlaying,
    canSkip,
    isPremium,
    skipsRemaining,
  } = usePlayer();

  if (!currentSong) {
    return (
      <div className="h-20 bg-gradient-to-b from-card to-background border-t border-border flex items-center justify-center">
        <p className="text-muted-foreground text-sm" data-testid="text-no-song">Select a song to start playing</p>
      </div>
    );
  }

  if (isAdPlaying) {
    return (
      <div className="h-20 bg-gradient-to-b from-muted to-background border-t border-border px-4 flex items-center justify-center gap-4">
        <Radio className="w-6 h-6 text-primary animate-pulse" />
        <div className="text-center">
          <p className="font-medium" data-testid="text-ad-playing">Advertisement Playing</p>
          <p className="text-sm text-muted-foreground">
            <Link href="/premium" className="text-primary hover:underline">
              Go Premium
            </Link>
            {" "}for ad-free listening
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-20 bg-gradient-to-b from-card to-background border-t border-border px-4 grid grid-cols-3 items-center gap-4">
      {/* Song info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-14 h-14 rounded-md bg-muted flex-shrink-0 overflow-hidden">
          {currentSong.album?.imageUrl ? (
            <img
              src={currentSong.album.imageUrl}
              alt={currentSong.album.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
              <ListMusic className="w-6 h-6 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-sm truncate" data-testid="text-now-playing-title">{currentSong.title}</p>
          <p className="text-xs text-muted-foreground truncate" data-testid="text-now-playing-artist">
            {currentSong.artist.name}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="flex-shrink-0 text-muted-foreground" data-testid="button-like-song">
          <Heart className="w-4 h-4" />
        </Button>
      </div>

      {/* Player controls */}
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleShuffle}
            className={isShuffled ? "text-primary" : "text-muted-foreground"}
            data-testid="button-shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={prevSong}
            disabled={!canSkip}
            className={!canSkip ? "opacity-50" : ""}
            data-testid="button-prev"
          >
            <SkipBack className="w-5 h-5" />
          </Button>
          <Button
            size="icon"
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-foreground text-background"
            data-testid="button-play-pause"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={nextSong}
            disabled={!canSkip}
            className={!canSkip ? "opacity-50" : ""}
            data-testid="button-next"
          >
            <SkipForward className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleRepeat}
            className={repeatMode !== "off" ? "text-primary" : "text-muted-foreground"}
            data-testid="button-repeat"
          >
            {repeatMode === "one" ? (
              <Repeat1 className="w-4 h-4" />
            ) : (
              <Repeat className="w-4 h-4" />
            )}
          </Button>
        </div>
        <div className="flex items-center gap-2 w-full max-w-md">
          <span className="text-xs text-muted-foreground w-10 text-right" data-testid="text-current-time">
            {formatTime(currentTime)}
          </span>
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={1}
            onValueChange={([value]) => seek(value)}
            className="flex-1"
            data-testid="slider-progress"
          />
          <span className="text-xs text-muted-foreground w-10" data-testid="text-duration">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume controls and tier info */}
      <div className="flex items-center justify-end gap-2">
        {!isPremium && (
          <Link href="/premium">
            <Badge variant="outline" className="cursor-pointer mr-2" data-testid="badge-skips">
              {skipsRemaining} skips left
            </Badge>
          </Link>
        )}
        {isPremium && (
          <Badge className="bg-primary/20 text-primary border-primary/30 mr-2" data-testid="badge-premium">
            <Crown className="w-3 h-3 mr-1" />
            Premium
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleMute}
          className="text-muted-foreground"
          data-testid="button-mute"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-5 h-5" />
          ) : (
            <Volume2 className="w-5 h-5" />
          )}
        </Button>
        <Slider
          value={[isMuted ? 0 : volume * 100]}
          max={100}
          step={1}
          onValueChange={([value]) => setVolume(value / 100)}
          className="w-24"
          data-testid="slider-volume"
        />
      </div>
    </div>
  );
}
