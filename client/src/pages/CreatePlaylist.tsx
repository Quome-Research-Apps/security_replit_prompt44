import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { ListMusic, ArrowLeft } from "lucide-react";

const playlistSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(true),
});

type PlaylistFormData = z.infer<typeof playlistSchema>;

export default function CreatePlaylist() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const form = useForm<PlaylistFormData>({
    resolver: zodResolver(playlistSchema),
    defaultValues: {
      name: "",
      description: "",
      isPublic: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: PlaylistFormData) => {
      const response = await apiRequest("POST", "/api/playlists", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({ title: "Playlist created!" });
      queryClient.invalidateQueries({ queryKey: ["/api/library"] });
      navigate(`/playlist/${data.id}`);
    },
    onError: () => {
      toast({ title: "Failed to create playlist", variant: "destructive" });
    },
  });

  const onSubmit = (data: PlaylistFormData) => {
    createMutation.mutate(data);
  };

  if (authLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-xl font-semibold mb-2">Sign in to create playlists</h2>
        <p className="text-muted-foreground mb-6">
          Create your own playlists and save your favorite songs.
        </p>
        <a href="/api/login">
          <Button>Log in</Button>
        </a>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl">
      <Button
        variant="ghost"
        onClick={() => navigate("/library")}
        className="mb-6"
        data-testid="button-back"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Library
      </Button>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-primary/30 to-chart-2/30 flex items-center justify-center">
          <ListMusic className="w-12 h-12 text-muted-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-create-playlist">Create Playlist</h1>
          <p className="text-muted-foreground">Add details for your new playlist</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="My awesome playlist"
                    {...field}
                    data-testid="input-playlist-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description (optional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe your playlist..."
                    className="resize-none"
                    rows={3}
                    {...field}
                    data-testid="input-playlist-description"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isPublic"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Public playlist</FormLabel>
                  <FormDescription>
                    Allow others to see and follow this playlist
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-public"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/library")}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              data-testid="button-create"
            >
              {createMutation.isPending ? "Creating..." : "Create Playlist"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
