import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models
export * from "./models/auth";

// User profiles with premium tier status
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  isPremium: boolean("is_premium").default(false).notNull(),
  skipsRemaining: integer("skips_remaining").default(6).notNull(),
  lastSkipReset: timestamp("last_skip_reset").defaultNow(),
  songsPlayedToday: integer("songs_played_today").default(0).notNull(),
  lastSongReset: timestamp("last_song_reset").defaultNow(),
});

// Genres
export const genres = pgTable("genres", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  imageUrl: text("image_url"),
  color: text("color"),
});

// Artists
export const artists = pgTable("artists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  bio: text("bio"),
  imageUrl: text("image_url"),
  monthlyListeners: integer("monthly_listeners").default(0),
  verified: boolean("verified").default(false),
});

// Albums
export const albums = pgTable("albums", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  artistId: varchar("artist_id").notNull(),
  imageUrl: text("image_url"),
  releaseYear: integer("release_year"),
  albumType: text("album_type").default("album"),
});

// Songs
export const songs = pgTable("songs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  artistId: varchar("artist_id").notNull(),
  albumId: varchar("album_id"),
  genreId: varchar("genre_id"),
  duration: integer("duration").notNull(),
  audioUrl: text("audio_url"),
  trackNumber: integer("track_number"),
  plays: integer("plays").default(0),
  isExplicit: boolean("is_explicit").default(false),
});

// Playlists
export const playlists = pgTable("playlists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  ownerId: varchar("owner_id").notNull(),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Playlist songs (junction table)
export const playlistSongs = pgTable("playlist_songs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playlistId: varchar("playlist_id").notNull(),
  songId: varchar("song_id").notNull(),
  position: integer("position").notNull(),
  addedAt: timestamp("added_at").defaultNow(),
});

// Followed playlists
export const followedPlaylists = pgTable("followed_playlists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  playlistId: varchar("playlist_id").notNull(),
  followedAt: timestamp("followed_at").defaultNow(),
});

// Liked songs
export const likedSongs = pgTable("liked_songs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  songId: varchar("song_id").notNull(),
  likedAt: timestamp("liked_at").defaultNow(),
});

// Following artists
export const followedArtists = pgTable("followed_artists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  artistId: varchar("artist_id").notNull(),
  followedAt: timestamp("followed_at").defaultNow(),
});

// Relations
export const artistsRelations = relations(artists, ({ many }) => ({
  albums: many(albums),
  songs: many(songs),
}));

export const albumsRelations = relations(albums, ({ one, many }) => ({
  artist: one(artists, {
    fields: [albums.artistId],
    references: [artists.id],
  }),
  songs: many(songs),
}));

export const songsRelations = relations(songs, ({ one }) => ({
  artist: one(artists, {
    fields: [songs.artistId],
    references: [artists.id],
  }),
  album: one(albums, {
    fields: [songs.albumId],
    references: [albums.id],
  }),
  genre: one(genres, {
    fields: [songs.genreId],
    references: [genres.id],
  }),
}));

export const playlistsRelations = relations(playlists, ({ many }) => ({
  songs: many(playlistSongs),
}));

export const playlistSongsRelations = relations(playlistSongs, ({ one }) => ({
  playlist: one(playlists, {
    fields: [playlistSongs.playlistId],
    references: [playlists.id],
  }),
  song: one(songs, {
    fields: [playlistSongs.songId],
    references: [songs.id],
  }),
}));

// Insert schemas
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true });
export const insertGenreSchema = createInsertSchema(genres).omit({ id: true });
export const insertArtistSchema = createInsertSchema(artists).omit({ id: true });
export const insertAlbumSchema = createInsertSchema(albums).omit({ id: true });
export const insertSongSchema = createInsertSchema(songs).omit({ id: true });
export const insertPlaylistSchema = createInsertSchema(playlists).omit({ id: true, createdAt: true });
export const insertPlaylistSongSchema = createInsertSchema(playlistSongs).omit({ id: true, addedAt: true });
export const insertLikedSongSchema = createInsertSchema(likedSongs).omit({ id: true, likedAt: true });
export const insertFollowedArtistSchema = createInsertSchema(followedArtists).omit({ id: true, followedAt: true });
export const insertFollowedPlaylistSchema = createInsertSchema(followedPlaylists).omit({ id: true, followedAt: true });

// Types
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertGenre = z.infer<typeof insertGenreSchema>;
export type Genre = typeof genres.$inferSelect;
export type InsertArtist = z.infer<typeof insertArtistSchema>;
export type Artist = typeof artists.$inferSelect;
export type InsertAlbum = z.infer<typeof insertAlbumSchema>;
export type Album = typeof albums.$inferSelect;
export type InsertSong = z.infer<typeof insertSongSchema>;
export type Song = typeof songs.$inferSelect;
export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;
export type Playlist = typeof playlists.$inferSelect;
export type InsertPlaylistSong = z.infer<typeof insertPlaylistSongSchema>;
export type PlaylistSong = typeof playlistSongs.$inferSelect;
export type InsertLikedSong = z.infer<typeof insertLikedSongSchema>;
export type LikedSong = typeof likedSongs.$inferSelect;
export type InsertFollowedArtist = z.infer<typeof insertFollowedArtistSchema>;
export type FollowedArtist = typeof followedArtists.$inferSelect;
export type InsertFollowedPlaylist = z.infer<typeof insertFollowedPlaylistSchema>;
export type FollowedPlaylist = typeof followedPlaylists.$inferSelect;

// Extended types for frontend
export type SongWithDetails = Song & {
  artist: Artist;
  album?: Album | null;
};

export type AlbumWithDetails = Album & {
  artist: Artist;
  songs: Song[];
};

export type PlaylistWithDetails = Playlist & {
  songs: (PlaylistSong & { song: SongWithDetails })[];
  songCount: number;
  totalDuration: number;
};

export type ArtistWithDetails = Artist & {
  albums: Album[];
  topSongs: SongWithDetails[];
};
