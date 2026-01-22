import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { MusicCard } from "@/components/MusicCard";
import { SongRow, SongRowHeader } from "@/components/SongRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search as SearchIcon } from "lucide-react";
import type { Album, Artist, Playlist, SongWithDetails, Genre } from "@shared/schema";

interface SearchResults {
  songs: SongWithDetails[];
  albums: (Album & { artist: Artist; songs: SongWithDetails[] })[];
  artists: Artist[];
  playlists: (Playlist & { songs: SongWithDetails[] })[];
}

export default function Search() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const { data: genres, isLoading: genresLoading } = useQuery<Genre[]>({
    queryKey: ["/api/genres"],
  });

  const { data: results, isLoading: searchLoading } = useQuery<SearchResults>({
    queryKey: [`/api/search?q=${encodeURIComponent(debouncedQuery)}`],
    enabled: debouncedQuery.length > 0,
  });

  const handleSearch = (value: string) => {
    setQuery(value);
    const timeout = setTimeout(() => {
      setDebouncedQuery(value);
    }, 300);
    return () => clearTimeout(timeout);
  };

  const hasResults = results && (
    results.songs.length > 0 ||
    results.albums.length > 0 ||
    results.artists.length > 0 ||
    results.playlists.length > 0
  );

  return (
    <div className="p-6 pb-28">
      <div className="max-w-md mb-8">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="What do you want to listen to?"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 h-12 text-base bg-card"
            data-testid="input-search"
          />
        </div>
      </div>

      {query.length === 0 ? (
        <div>
          <h2 className="text-2xl font-bold mb-6" data-testid="text-browse-all">Browse all</h2>
          {genresLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-lg" />
              ))}
            </div>
          ) : genres && genres.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {genres.map((genre) => (
                <div
                  key={genre.id}
                  className="relative aspect-square rounded-lg overflow-hidden cursor-pointer hover-elevate"
                  style={{ backgroundColor: genre.color || 'hsl(var(--muted))' }}
                  data-testid={`genre-${genre.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <p className="absolute top-4 left-4 text-xl font-bold text-white drop-shadow-lg">
                    {genre.name}
                  </p>
                  {genre.imageUrl && (
                    <img
                      src={genre.imageUrl}
                      alt={genre.name}
                      className="absolute bottom-0 right-0 w-24 h-24 object-cover rotate-25 translate-x-4 translate-y-2"
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No genres available</p>
            </div>
          )}
        </div>
      ) : searchLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-32" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-md" />
          ))}
        </div>
      ) : hasResults ? (
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            <TabsTrigger value="songs" data-testid="tab-songs">Songs</TabsTrigger>
            <TabsTrigger value="artists" data-testid="tab-artists">Artists</TabsTrigger>
            <TabsTrigger value="albums" data-testid="tab-albums">Albums</TabsTrigger>
            <TabsTrigger value="playlists" data-testid="tab-playlists">Playlists</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-8">
            {results.songs.length > 0 && (
              <section>
                <h3 className="text-xl font-bold mb-4">Songs</h3>
                <div className="space-y-1">
                  {results.songs.slice(0, 4).map((song, index) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      index={index}
                      queue={results.songs}
                    />
                  ))}
                </div>
              </section>
            )}

            {results.artists.length > 0 && (
              <section>
                <h3 className="text-xl font-bold mb-4">Artists</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {results.artists.slice(0, 6).map((artist) => (
                    <MusicCard
                      key={artist.id}
                      title={artist.name}
                      subtitle="Artist"
                      imageUrl={artist.imageUrl}
                      href={`/artist/${artist.id}`}
                      type="artist"
                    />
                  ))}
                </div>
              </section>
            )}

            {results.albums.length > 0 && (
              <section>
                <h3 className="text-xl font-bold mb-4">Albums</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {results.albums.slice(0, 6).map((album) => (
                    <MusicCard
                      key={album.id}
                      title={album.title}
                      subtitle={album.artist.name}
                      imageUrl={album.imageUrl}
                      href={`/album/${album.id}`}
                      type="album"
                      songs={album.songs}
                    />
                  ))}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="songs">
            {results.songs.length > 0 ? (
              <div>
                <SongRowHeader />
                <div className="space-y-1">
                  {results.songs.map((song, index) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      index={index}
                      queue={results.songs}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No songs found</p>
            )}
          </TabsContent>

          <TabsContent value="artists">
            {results.artists.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {results.artists.map((artist) => (
                  <MusicCard
                    key={artist.id}
                    title={artist.name}
                    subtitle="Artist"
                    imageUrl={artist.imageUrl}
                    href={`/artist/${artist.id}`}
                    type="artist"
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No artists found</p>
            )}
          </TabsContent>

          <TabsContent value="albums">
            {results.albums.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {results.albums.map((album) => (
                  <MusicCard
                    key={album.id}
                    title={album.title}
                    subtitle={album.artist.name}
                    imageUrl={album.imageUrl}
                    href={`/album/${album.id}`}
                    type="album"
                    songs={album.songs}
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No albums found</p>
            )}
          </TabsContent>

          <TabsContent value="playlists">
            {results.playlists.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {results.playlists.map((playlist) => (
                  <MusicCard
                    key={playlist.id}
                    title={playlist.name}
                    subtitle={`${playlist.songs?.length || 0} songs`}
                    imageUrl={playlist.imageUrl}
                    href={`/playlist/${playlist.id}`}
                    type="playlist"
                    songs={playlist.songs}
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No playlists found</p>
            )}
          </TabsContent>
        </Tabs>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No results found for "{query}"</p>
        </div>
      )}
    </div>
  );
}
