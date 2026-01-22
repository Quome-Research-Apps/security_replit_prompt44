import { useQuery } from "@tanstack/react-query";
import { MusicCard, QuickPlayCard } from "@/components/MusicCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Album, Artist, Playlist, SongWithDetails } from "@shared/schema";

interface HomeData {
  recentlyPlayed: (Playlist & { songs: SongWithDetails[] })[];
  featuredAlbums: (Album & { artist: Artist; songs: SongWithDetails[] })[];
  topArtists: Artist[];
  newReleases: (Album & { artist: Artist; songs: SongWithDetails[] })[];
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Home() {
  const { data, isLoading } = useQuery<HomeData>({
    queryKey: ["/api/home"],
  });

  if (isLoading) {
    return <HomeLoading />;
  }

  const greeting = getGreeting();

  return (
    <div className="p-6 space-y-8 pb-28">
      <section>
        <h1 className="text-3xl font-bold mb-6" data-testid="text-greeting">{greeting}</h1>
        
        {data?.recentlyPlayed && data.recentlyPlayed.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {data.recentlyPlayed.slice(0, 6).map((playlist) => (
              <QuickPlayCard
                key={playlist.id}
                title={playlist.name}
                imageUrl={playlist.imageUrl}
                href={`/playlist/${playlist.id}`}
                songs={playlist.songs}
              />
            ))}
          </div>
        )}
      </section>

      {data?.featuredAlbums && data.featuredAlbums.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4" data-testid="text-featured-albums">Featured Albums</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {data.featuredAlbums.map((album) => (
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

      {data?.topArtists && data.topArtists.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4" data-testid="text-top-artists">Popular Artists</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {data.topArtists.map((artist) => (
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

      {data?.newReleases && data.newReleases.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4" data-testid="text-new-releases">New Releases</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {data.newReleases.map((album) => (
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

      {/* Empty state if no data */}
      {(!data || (
        (!data.recentlyPlayed || data.recentlyPlayed.length === 0) &&
        (!data.featuredAlbums || data.featuredAlbums.length === 0) &&
        (!data.topArtists || data.topArtists.length === 0)
      )) && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold mb-2">Welcome to Wavelength</h2>
          <p className="text-muted-foreground max-w-md">
            Start exploring to discover new music. Use the search to find your favorite artists and songs.
          </p>
        </div>
      )}
    </div>
  );
}

function HomeLoading() {
  return (
    <div className="p-6 space-y-8">
      <section>
        <Skeleton className="h-9 w-48 mb-6" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-md" />
          ))}
        </div>
      </section>

      <section>
        <Skeleton className="h-8 w-40 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square rounded-md" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
