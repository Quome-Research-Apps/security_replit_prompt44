import { 
  userProfiles, 
  genres, 
  artists, 
  albums, 
  songs, 
  playlists, 
  playlistSongs, 
  likedSongs, 
  followedArtists,
  followedPlaylists,
  type UserProfile, 
  type InsertUserProfile,
  type Genre,
  type InsertGenre,
  type Artist,
  type InsertArtist,
  type Album,
  type InsertAlbum,
  type Song,
  type InsertSong,
  type Playlist,
  type InsertPlaylist,
  type PlaylistSong,
  type InsertPlaylistSong,
  type LikedSong,
  type InsertLikedSong,
  type FollowedArtist,
  type InsertFollowedArtist,
  type FollowedPlaylist,
  type InsertFollowedPlaylist,
  type SongWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, ilike, or, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User profiles
  getProfile(userId: string): Promise<UserProfile | undefined>;
  createProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile | undefined>;
  
  // Genres
  getAllGenres(): Promise<Genre[]>;
  createGenre(genre: InsertGenre): Promise<Genre>;
  
  // Artists
  getArtist(id: string): Promise<Artist | undefined>;
  getAllArtists(): Promise<Artist[]>;
  searchArtists(query: string): Promise<Artist[]>;
  createArtist(artist: InsertArtist): Promise<Artist>;
  getTopArtists(limit?: number): Promise<Artist[]>;
  
  // Albums
  getAlbum(id: string): Promise<(Album & { artist: Artist }) | undefined>;
  getAlbumsByArtist(artistId: string): Promise<Album[]>;
  getAllAlbums(): Promise<(Album & { artist: Artist })[]>;
  searchAlbums(query: string): Promise<(Album & { artist: Artist })[]>;
  createAlbum(album: InsertAlbum): Promise<Album>;
  
  // Songs
  getSong(id: string): Promise<SongWithDetails | undefined>;
  getSongsByAlbum(albumId: string): Promise<SongWithDetails[]>;
  getSongsByArtist(artistId: string): Promise<SongWithDetails[]>;
  searchSongs(query: string): Promise<SongWithDetails[]>;
  createSong(song: InsertSong): Promise<Song>;
  getAllSongs(): Promise<SongWithDetails[]>;
  
  // Playlists
  getPlaylist(id: string): Promise<Playlist | undefined>;
  getPlaylistsByUser(userId: string): Promise<Playlist[]>;
  searchPlaylists(query: string): Promise<Playlist[]>;
  createPlaylist(playlist: InsertPlaylist): Promise<Playlist>;
  updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined>;
  deletePlaylist(id: string): Promise<void>;
  
  // Playlist songs
  getPlaylistSongs(playlistId: string): Promise<SongWithDetails[]>;
  addSongToPlaylist(data: InsertPlaylistSong): Promise<PlaylistSong>;
  removeSongFromPlaylist(playlistId: string, songId: string): Promise<void>;
  
  // Liked songs
  getLikedSongs(userId: string): Promise<SongWithDetails[]>;
  likeSong(data: InsertLikedSong): Promise<LikedSong>;
  unlikeSong(userId: string, songId: string): Promise<void>;
  isLiked(userId: string, songId: string): Promise<boolean>;
  getLikedSongsCount(userId: string): Promise<number>;
  
  // Followed artists
  getFollowedArtists(userId: string): Promise<Artist[]>;
  followArtist(data: InsertFollowedArtist): Promise<FollowedArtist>;
  unfollowArtist(userId: string, artistId: string): Promise<void>;
  isFollowingArtist(userId: string, artistId: string): Promise<boolean>;
  
  // Followed playlists
  getFollowedPlaylists(userId: string): Promise<Playlist[]>;
  followPlaylist(data: InsertFollowedPlaylist): Promise<FollowedPlaylist>;
  unfollowPlaylist(userId: string, playlistId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User profiles
  async getProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [created] = await db.insert(userProfiles).values(profile).returning();
    return created;
  }

  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile | undefined> {
    const [updated] = await db
      .update(userProfiles)
      .set(updates)
      .where(eq(userProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Genres
  async getAllGenres(): Promise<Genre[]> {
    return db.select().from(genres);
  }

  async createGenre(genre: InsertGenre): Promise<Genre> {
    const [created] = await db.insert(genres).values(genre).returning();
    return created;
  }

  // Artists
  async getArtist(id: string): Promise<Artist | undefined> {
    const [artist] = await db.select().from(artists).where(eq(artists.id, id));
    return artist;
  }

  async getAllArtists(): Promise<Artist[]> {
    return db.select().from(artists);
  }

  async searchArtists(query: string): Promise<Artist[]> {
    return db.select().from(artists).where(ilike(artists.name, `%${query}%`)).limit(20);
  }

  async createArtist(artist: InsertArtist): Promise<Artist> {
    const [created] = await db.insert(artists).values(artist).returning();
    return created;
  }

  async getTopArtists(limit = 6): Promise<Artist[]> {
    return db.select().from(artists).orderBy(desc(artists.monthlyListeners)).limit(limit);
  }

  // Albums
  async getAlbum(id: string): Promise<(Album & { artist: Artist }) | undefined> {
    const [result] = await db
      .select()
      .from(albums)
      .innerJoin(artists, eq(albums.artistId, artists.id))
      .where(eq(albums.id, id));
    
    if (!result) return undefined;
    return { ...result.albums, artist: result.artists };
  }

  async getAlbumsByArtist(artistId: string): Promise<Album[]> {
    return db.select().from(albums).where(eq(albums.artistId, artistId));
  }

  async getAllAlbums(): Promise<(Album & { artist: Artist })[]> {
    const results = await db
      .select()
      .from(albums)
      .innerJoin(artists, eq(albums.artistId, artists.id));
    
    return results.map(r => ({ ...r.albums, artist: r.artists }));
  }

  async searchAlbums(query: string): Promise<(Album & { artist: Artist })[]> {
    const results = await db
      .select()
      .from(albums)
      .innerJoin(artists, eq(albums.artistId, artists.id))
      .where(ilike(albums.title, `%${query}%`))
      .limit(20);
    
    return results.map(r => ({ ...r.albums, artist: r.artists }));
  }

  async createAlbum(album: InsertAlbum): Promise<Album> {
    const [created] = await db.insert(albums).values(album).returning();
    return created;
  }

  // Songs
  async getSong(id: string): Promise<SongWithDetails | undefined> {
    const [result] = await db
      .select()
      .from(songs)
      .innerJoin(artists, eq(songs.artistId, artists.id))
      .leftJoin(albums, eq(songs.albumId, albums.id))
      .where(eq(songs.id, id));
    
    if (!result) return undefined;
    return { ...result.songs, artist: result.artists, album: result.albums };
  }

  async getSongsByAlbum(albumId: string): Promise<SongWithDetails[]> {
    const results = await db
      .select()
      .from(songs)
      .innerJoin(artists, eq(songs.artistId, artists.id))
      .leftJoin(albums, eq(songs.albumId, albums.id))
      .where(eq(songs.albumId, albumId))
      .orderBy(songs.trackNumber);
    
    return results.map(r => ({ ...r.songs, artist: r.artists, album: r.albums }));
  }

  async getSongsByArtist(artistId: string): Promise<SongWithDetails[]> {
    const results = await db
      .select()
      .from(songs)
      .innerJoin(artists, eq(songs.artistId, artists.id))
      .leftJoin(albums, eq(songs.albumId, albums.id))
      .where(eq(songs.artistId, artistId))
      .orderBy(desc(songs.plays))
      .limit(10);
    
    return results.map(r => ({ ...r.songs, artist: r.artists, album: r.albums }));
  }

  async searchSongs(query: string): Promise<SongWithDetails[]> {
    const results = await db
      .select()
      .from(songs)
      .innerJoin(artists, eq(songs.artistId, artists.id))
      .leftJoin(albums, eq(songs.albumId, albums.id))
      .where(or(
        ilike(songs.title, `%${query}%`),
        ilike(artists.name, `%${query}%`)
      ))
      .limit(20);
    
    return results.map(r => ({ ...r.songs, artist: r.artists, album: r.albums }));
  }

  async createSong(song: InsertSong): Promise<Song> {
    const [created] = await db.insert(songs).values(song).returning();
    return created;
  }

  async getAllSongs(): Promise<SongWithDetails[]> {
    const results = await db
      .select()
      .from(songs)
      .innerJoin(artists, eq(songs.artistId, artists.id))
      .leftJoin(albums, eq(songs.albumId, albums.id));
    
    return results.map(r => ({ ...r.songs, artist: r.artists, album: r.albums }));
  }

  // Playlists
  async getPlaylist(id: string): Promise<Playlist | undefined> {
    const [playlist] = await db.select().from(playlists).where(eq(playlists.id, id));
    return playlist;
  }

  async getPlaylistsByUser(userId: string): Promise<Playlist[]> {
    return db.select().from(playlists).where(eq(playlists.ownerId, userId));
  }

  async searchPlaylists(query: string): Promise<Playlist[]> {
    return db
      .select()
      .from(playlists)
      .where(and(
        ilike(playlists.name, `%${query}%`),
        eq(playlists.isPublic, true)
      ))
      .limit(20);
  }

  async createPlaylist(playlist: InsertPlaylist): Promise<Playlist> {
    const [created] = await db.insert(playlists).values(playlist).returning();
    return created;
  }

  async updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined> {
    const [updated] = await db
      .update(playlists)
      .set(updates)
      .where(eq(playlists.id, id))
      .returning();
    return updated;
  }

  async deletePlaylist(id: string): Promise<void> {
    await db.delete(playlistSongs).where(eq(playlistSongs.playlistId, id));
    await db.delete(playlists).where(eq(playlists.id, id));
  }

  // Playlist songs
  async getPlaylistSongs(playlistId: string): Promise<SongWithDetails[]> {
    const results = await db
      .select()
      .from(playlistSongs)
      .innerJoin(songs, eq(playlistSongs.songId, songs.id))
      .innerJoin(artists, eq(songs.artistId, artists.id))
      .leftJoin(albums, eq(songs.albumId, albums.id))
      .where(eq(playlistSongs.playlistId, playlistId))
      .orderBy(playlistSongs.position);
    
    return results.map(r => ({ ...r.songs, artist: r.artists, album: r.albums }));
  }

  async addSongToPlaylist(data: InsertPlaylistSong): Promise<PlaylistSong> {
    const [created] = await db.insert(playlistSongs).values(data).returning();
    return created;
  }

  async removeSongFromPlaylist(playlistId: string, songId: string): Promise<void> {
    await db
      .delete(playlistSongs)
      .where(and(
        eq(playlistSongs.playlistId, playlistId),
        eq(playlistSongs.songId, songId)
      ));
  }

  // Liked songs
  async getLikedSongs(userId: string): Promise<SongWithDetails[]> {
    const results = await db
      .select()
      .from(likedSongs)
      .innerJoin(songs, eq(likedSongs.songId, songs.id))
      .innerJoin(artists, eq(songs.artistId, artists.id))
      .leftJoin(albums, eq(songs.albumId, albums.id))
      .where(eq(likedSongs.userId, userId))
      .orderBy(desc(likedSongs.likedAt));
    
    return results.map(r => ({ ...r.songs, artist: r.artists, album: r.albums }));
  }

  async likeSong(data: InsertLikedSong): Promise<LikedSong> {
    const [created] = await db.insert(likedSongs).values(data).returning();
    return created;
  }

  async unlikeSong(userId: string, songId: string): Promise<void> {
    await db
      .delete(likedSongs)
      .where(and(
        eq(likedSongs.userId, userId),
        eq(likedSongs.songId, songId)
      ));
  }

  async isLiked(userId: string, songId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(likedSongs)
      .where(and(
        eq(likedSongs.userId, userId),
        eq(likedSongs.songId, songId)
      ));
    return !!result;
  }

  async getLikedSongsCount(userId: string): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(likedSongs)
      .where(eq(likedSongs.userId, userId));
    return Number(result?.count || 0);
  }

  // Followed artists
  async getFollowedArtists(userId: string): Promise<Artist[]> {
    const results = await db
      .select()
      .from(followedArtists)
      .innerJoin(artists, eq(followedArtists.artistId, artists.id))
      .where(eq(followedArtists.userId, userId));
    
    return results.map(r => r.artists);
  }

  async followArtist(data: InsertFollowedArtist): Promise<FollowedArtist> {
    const [created] = await db.insert(followedArtists).values(data).returning();
    return created;
  }

  async unfollowArtist(userId: string, artistId: string): Promise<void> {
    await db
      .delete(followedArtists)
      .where(and(
        eq(followedArtists.userId, userId),
        eq(followedArtists.artistId, artistId)
      ));
  }

  async isFollowingArtist(userId: string, artistId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(followedArtists)
      .where(and(
        eq(followedArtists.userId, userId),
        eq(followedArtists.artistId, artistId)
      ));
    return !!result;
  }

  // Followed playlists
  async getFollowedPlaylists(userId: string): Promise<Playlist[]> {
    const results = await db
      .select()
      .from(followedPlaylists)
      .innerJoin(playlists, eq(followedPlaylists.playlistId, playlists.id))
      .where(eq(followedPlaylists.userId, userId));
    
    return results.map(r => r.playlists);
  }

  async followPlaylist(data: InsertFollowedPlaylist): Promise<FollowedPlaylist> {
    const [created] = await db.insert(followedPlaylists).values(data).returning();
    return created;
  }

  async unfollowPlaylist(userId: string, playlistId: string): Promise<void> {
    await db
      .delete(followedPlaylists)
      .where(and(
        eq(followedPlaylists.userId, userId),
        eq(followedPlaylists.playlistId, playlistId)
      ));
  }
}

export const storage = new DatabaseStorage();
