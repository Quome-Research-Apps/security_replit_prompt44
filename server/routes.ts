import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { users } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // Helper to get user ID from request
  const getUserId = (req: any): string | null => {
    return req.user?.claims?.sub || null;
  };

  // ============ Profile Routes ============
  
  app.get("/api/profile", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      let profile = await storage.getProfile(userId);
      if (!profile) {
        profile = await storage.createProfile({ userId });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error getting profile:", error);
      res.status(500).json({ message: "Failed to get profile" });
    }
  });

  app.post("/api/profile/upgrade", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      let profile = await storage.getProfile(userId);
      if (!profile) {
        profile = await storage.createProfile({ userId });
      }

      const updated = await storage.updateProfile(userId, { isPremium: true, skipsRemaining: 999 });
      res.json(updated);
    } catch (error) {
      console.error("Error upgrading:", error);
      res.status(500).json({ message: "Failed to upgrade" });
    }
  });

  app.post("/api/profile/downgrade", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const updated = await storage.updateProfile(userId, { isPremium: false, skipsRemaining: 6 });
      res.json(updated);
    } catch (error) {
      console.error("Error downgrading:", error);
      res.status(500).json({ message: "Failed to downgrade" });
    }
  });

  app.post("/api/profile/skip", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      let profile = await storage.getProfile(userId);
      if (!profile) {
        profile = await storage.createProfile({ userId });
      }

      if (profile.isPremium) {
        return res.json(profile);
      }

      const now = new Date();
      const lastReset = profile.lastSkipReset ? new Date(profile.lastSkipReset) : new Date(0);
      const hoursSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60);

      let newSkipsRemaining = profile.skipsRemaining;
      let newLastSkipReset = profile.lastSkipReset;

      if (hoursSinceReset >= 1) {
        newSkipsRemaining = 6 - 1;
        newLastSkipReset = now;
      } else {
        if (newSkipsRemaining <= 0) {
          return res.status(429).json({ 
            message: "No skips remaining",
            skipsRemaining: 0,
            nextResetAt: new Date(lastReset.getTime() + 60 * 60 * 1000)
          });
        }
        newSkipsRemaining = newSkipsRemaining - 1;
      }

      const updated = await storage.updateProfile(userId, { 
        skipsRemaining: newSkipsRemaining,
        lastSkipReset: newLastSkipReset
      });
      
      res.json(updated);
    } catch (error) {
      console.error("Error recording skip:", error);
      res.status(500).json({ message: "Failed to record skip" });
    }
  });

  // ============ Home Route ============
  
  app.get("/api/home", async (req, res) => {
    try {
      const userId = getUserId(req);
      
      // Get featured albums with songs
      const allAlbums = await storage.getAllAlbums();
      const featuredAlbums = await Promise.all(
        allAlbums.slice(0, 6).map(async (album) => {
          const songs = await storage.getSongsByAlbum(album.id);
          return { ...album, songs };
        })
      );

      // Get top artists
      const topArtists = await storage.getTopArtists(6);

      // Get new releases (latest albums)
      const newReleases = await Promise.all(
        allAlbums.slice(0, 6).map(async (album) => {
          const songs = await storage.getSongsByAlbum(album.id);
          return { ...album, songs };
        })
      );

      // Get recently played playlists (user's playlists for now)
      let recentlyPlayed: any[] = [];
      if (userId) {
        const userPlaylists = await storage.getPlaylistsByUser(userId);
        recentlyPlayed = await Promise.all(
          userPlaylists.slice(0, 6).map(async (playlist) => {
            const songs = await storage.getPlaylistSongs(playlist.id);
            return { ...playlist, songs };
          })
        );
      }

      res.json({
        recentlyPlayed,
        featuredAlbums,
        topArtists,
        newReleases,
      });
    } catch (error) {
      console.error("Error getting home data:", error);
      res.status(500).json({ message: "Failed to get home data" });
    }
  });

  // ============ Genre Routes ============
  
  app.get("/api/genres", async (req, res) => {
    try {
      const genres = await storage.getAllGenres();
      res.json(genres);
    } catch (error) {
      console.error("Error getting genres:", error);
      res.status(500).json({ message: "Failed to get genres" });
    }
  });

  // ============ Search Routes ============
  
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string || req.query["0"] as string || "";
      if (!query) {
        return res.json({ songs: [], albums: [], artists: [], playlists: [] });
      }

      const [songs, albums, artists, playlists] = await Promise.all([
        storage.searchSongs(query),
        storage.searchAlbums(query),
        storage.searchArtists(query),
        storage.searchPlaylists(query),
      ]);

      // Add songs to albums
      const albumsWithSongs = await Promise.all(
        albums.map(async (album) => {
          const albumSongs = await storage.getSongsByAlbum(album.id);
          return { ...album, songs: albumSongs };
        })
      );

      // Add songs to playlists
      const playlistsWithSongs = await Promise.all(
        playlists.map(async (playlist) => {
          const playlistSongs = await storage.getPlaylistSongs(playlist.id);
          return { ...playlist, songs: playlistSongs };
        })
      );

      res.json({
        songs,
        albums: albumsWithSongs,
        artists,
        playlists: playlistsWithSongs,
      });
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to search" });
    }
  });

  // ============ Artist Routes ============
  
  app.get("/api/artists/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);

      const artist = await storage.getArtist(id);
      if (!artist) {
        return res.status(404).json({ message: "Artist not found" });
      }

      const [topSongs, albumsList, isFollowing] = await Promise.all([
        storage.getSongsByArtist(id),
        storage.getAlbumsByArtist(id),
        userId ? storage.isFollowingArtist(userId, id) : Promise.resolve(false),
      ]);

      // Get albums with songs
      const albumsWithSongs = await Promise.all(
        albumsList.map(async (album) => {
          const songs = await storage.getSongsByAlbum(album.id);
          return { ...album, artist, songs };
        })
      );

      res.json({
        artist,
        topSongs,
        albums: albumsWithSongs,
        isFollowing,
      });
    } catch (error) {
      console.error("Error getting artist:", error);
      res.status(500).json({ message: "Failed to get artist" });
    }
  });

  app.post("/api/artists/:id/follow", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const existing = await storage.isFollowingArtist(userId, id);
      if (!existing) {
        await storage.followArtist({ userId, artistId: id });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error following artist:", error);
      res.status(500).json({ message: "Failed to follow artist" });
    }
  });

  app.delete("/api/artists/:id/follow", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      await storage.unfollowArtist(userId, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unfollowing artist:", error);
      res.status(500).json({ message: "Failed to unfollow artist" });
    }
  });

  // ============ Album Routes ============
  
  app.get("/api/albums/:id", async (req, res) => {
    try {
      const { id } = req.params;

      const album = await storage.getAlbum(id);
      if (!album) {
        return res.status(404).json({ message: "Album not found" });
      }

      const songs = await storage.getSongsByAlbum(id);

      res.json({ album, songs });
    } catch (error) {
      console.error("Error getting album:", error);
      res.status(500).json({ message: "Failed to get album" });
    }
  });

  // ============ Playlist Routes ============
  
  app.get("/api/playlists/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);

      const playlist = await storage.getPlaylist(id);
      if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
      }

      const songs = await storage.getPlaylistSongs(id);

      // Get owner name
      let ownerName = "Unknown";
      const [owner] = await db.select().from(users).where(eq(users.id, playlist.ownerId));
      if (owner) {
        ownerName = owner.firstName || owner.email || "User";
      }

      const isOwner = userId === playlist.ownerId;

      res.json({
        playlist: { ...playlist, ownerName },
        songs,
        isOwner,
      });
    } catch (error) {
      console.error("Error getting playlist:", error);
      res.status(500).json({ message: "Failed to get playlist" });
    }
  });

  app.post("/api/playlists", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const { name, description, isPublic } = req.body;
      if (!name) {
        return res.status(400).json({ message: "Name is required" });
      }

      const playlist = await storage.createPlaylist({
        name,
        description: description || null,
        isPublic: isPublic ?? true,
        ownerId: userId,
        imageUrl: null,
      });

      res.json(playlist);
    } catch (error) {
      console.error("Error creating playlist:", error);
      res.status(500).json({ message: "Failed to create playlist" });
    }
  });

  app.patch("/api/playlists/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const playlist = await storage.getPlaylist(id);
      if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
      }

      if (playlist.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const { name, description, isPublic } = req.body;
      const updated = await storage.updatePlaylist(id, {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(isPublic !== undefined && { isPublic }),
      });

      res.json(updated);
    } catch (error) {
      console.error("Error updating playlist:", error);
      res.status(500).json({ message: "Failed to update playlist" });
    }
  });

  app.delete("/api/playlists/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const playlist = await storage.getPlaylist(id);
      if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
      }

      if (playlist.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.deletePlaylist(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting playlist:", error);
      res.status(500).json({ message: "Failed to delete playlist" });
    }
  });

  app.post("/api/playlists/:id/songs", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const playlist = await storage.getPlaylist(id);
      if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
      }

      if (playlist.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const { songId } = req.body;
      if (!songId) {
        return res.status(400).json({ message: "Song ID is required" });
      }

      const existingSongs = await storage.getPlaylistSongs(id);
      const position = existingSongs.length;

      const playlistSong = await storage.addSongToPlaylist({
        playlistId: id,
        songId,
        position,
      });

      res.json(playlistSong);
    } catch (error) {
      console.error("Error adding song to playlist:", error);
      res.status(500).json({ message: "Failed to add song" });
    }
  });

  app.delete("/api/playlists/:id/songs/:songId", isAuthenticated, async (req, res) => {
    try {
      const { id, songId } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const playlist = await storage.getPlaylist(id);
      if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
      }

      if (playlist.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.removeSongFromPlaylist(id, songId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing song from playlist:", error);
      res.status(500).json({ message: "Failed to remove song" });
    }
  });

  // ============ Library Routes ============
  
  app.get("/api/library", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const [userPlaylists, likedSongsCount] = await Promise.all([
        storage.getPlaylistsByUser(userId),
        storage.getLikedSongsCount(userId),
      ]);

      // Get playlists with songs
      const playlistsWithSongs = await Promise.all(
        userPlaylists.map(async (playlist) => {
          const songs = await storage.getPlaylistSongs(playlist.id);
          return { ...playlist, songs };
        })
      );

      res.json({
        playlists: playlistsWithSongs,
        likedSongsCount,
      });
    } catch (error) {
      console.error("Error getting library:", error);
      res.status(500).json({ message: "Failed to get library" });
    }
  });

  // ============ Liked Songs Routes ============
  
  app.get("/api/liked-songs", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const songs = await storage.getLikedSongs(userId);
      res.json(songs);
    } catch (error) {
      console.error("Error getting liked songs:", error);
      res.status(500).json({ message: "Failed to get liked songs" });
    }
  });

  app.post("/api/songs/:id/like", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const existing = await storage.isLiked(userId, id);
      if (!existing) {
        await storage.likeSong({ userId, songId: id });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error liking song:", error);
      res.status(500).json({ message: "Failed to like song" });
    }
  });

  app.delete("/api/songs/:id/like", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      await storage.unlikeSong(userId, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unliking song:", error);
      res.status(500).json({ message: "Failed to unlike song" });
    }
  });

  return httpServer;
}
