import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Play, Pause, Shuffle, Heart, MoreHorizontal, Pencil, Trash2, ListMusic } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { usePlayer } from "@/context/PlayerContext";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { Playlist as PlaylistType, SongWithDetails } from "@shared/schema";

interface PlaylistData {
  playlist: PlaylistType & { ownerName: string };
  songs: SongWithDetails[];
  isOwner: boolean;
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours} hr ${mins} min`;
  }
  return `${mins} min`;
}

export default function PlaylistPage() {
  const [, params] = useRoute("/playlist/:id");
  const playlistId = params?.id;
  const [, navigate] = useLocation();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { data, isLoading } = useQuery<PlaylistData>({
    queryKey: ["/api/playlists", playlistId],
    enabled: !!playlistId,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/playlists/${playlistId}`);
    },
    onSuccess: () => {
      toast({ title: "Playlist deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/library"] });
      navigate("/library");
    },
    onError: () => {
      toast({ title: "Failed to delete playlist", variant: "destructive" });
    },
  });

  if (isLoading) {
    return <PlaylistLoading />;
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Playlist not found</p>
      </div>
    );
  }

  const { playlist, songs, isOwner } = data;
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
      <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-b from-primary/10 to-background">
        <div className="w-48 h-48 md:w-56 md:h-56 flex-shrink-0 rounded-lg overflow-hidden shadow-xl">
          {playlist.imageUrl ? (
            <img
              src={playlist.imageUrl}
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-chart-2/30 flex items-center justify-center">
              <ListMusic className="w-16 h-16 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-sm font-medium mb-1">Playlist</p>
          <h1 className="text-4xl md:text-6xl font-bold mb-4" data-testid="text-playlist-name">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="text-muted-foreground mb-2" data-testid="text-playlist-description">
              {playlist.description}
            </p>
          )}
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold" data-testid="text-playlist-owner">
              {playlist.ownerName}
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground" data-testid="text-playlist-stats">
              {songs.length} songs, {formatDuration(totalDuration)}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 px-6 py-4">
        {songs.length > 0 && (
          <>
            <Button
              size="lg"
              className="w-14 h-14 rounded-full"
              onClick={handlePlay}
              data-testid="button-play-playlist"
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
              data-testid="button-shuffle-playlist"
            >
              <Shuffle className="w-6 h-6" />
            </Button>
          </>
        )}
        {isOwner && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-playlist-menu">
                <MoreHorizontal className="w-6 h-6" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem
                onClick={() => navigate(`/playlist/${playlistId}/edit`)}
                data-testid="menu-edit-playlist"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Edit details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteDialogOpen(true)}
                className="text-destructive"
                data-testid="menu-delete-playlist"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Track list */}
      {songs.length > 0 ? (
        <div className="px-6">
          <SongRowHeader />
          <div className="space-y-1">
            {songs.map((song, index) => (
              <SongRow
                key={song.id}
                song={song}
                index={index}
                queue={songs}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="px-6 py-12 text-center">
          <ListMusic className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">This playlist is empty</p>
          {isOwner && (
            <Button onClick={() => navigate("/search")} data-testid="button-find-songs">
              Find songs to add
            </Button>
          )}
        </div>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete playlist?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete "{playlist.name}" from your library. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              className="bg-destructive text-destructive-foreground"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PlaylistLoading() {
  return (
    <div className="pb-28">
      <div className="flex flex-col md:flex-row gap-6 p-6 bg-gradient-to-b from-primary/10 to-background">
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
      </div>
      <div className="px-6 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    </div>
  );
}
