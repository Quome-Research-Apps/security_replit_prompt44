import { db } from "./db";
import { genres, artists, albums, songs } from "@shared/schema";

// Sample free-to-use audio URLs (placeholder - in production would use actual music files)
const sampleAudioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

export async function seedDatabase() {
  console.log("Checking if seed data exists...");

  // Check if data already exists
  const existingGenres = await db.select().from(genres);
  if (existingGenres.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  console.log("Seeding database with sample data...");

  // Create genres
  const genreData = [
    { name: "Pop", color: "#E91E63" },
    { name: "Rock", color: "#9C27B0" },
    { name: "Hip Hop", color: "#FF5722" },
    { name: "Electronic", color: "#00BCD4" },
    { name: "Jazz", color: "#FF9800" },
    { name: "Classical", color: "#795548" },
    { name: "R&B", color: "#673AB7" },
    { name: "Country", color: "#4CAF50" },
    { name: "Latin", color: "#F44336" },
    { name: "Indie", color: "#2196F3" },
  ];

  const createdGenres = await db.insert(genres).values(genreData).returning();
  console.log(`Created ${createdGenres.length} genres`);

  // Create artists
  const artistData = [
    { 
      name: "The Midnight Sun", 
      bio: "An indie pop band known for their dreamy soundscapes and nostalgic melodies.",
      monthlyListeners: 1500000,
      verified: true,
      imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop"
    },
    { 
      name: "Electric Dreams", 
      bio: "Electronic music producer creating atmospheric synth-wave tracks.",
      monthlyListeners: 2300000,
      verified: true,
      imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop"
    },
    { 
      name: "Sarah Mitchell", 
      bio: "Singer-songwriter with a powerful voice and heartfelt lyrics.",
      monthlyListeners: 890000,
      verified: true,
      imageUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&h=400&fit=crop"
    },
    { 
      name: "Urban Flow", 
      bio: "Hip hop collective pushing boundaries with innovative beats.",
      monthlyListeners: 3100000,
      verified: true,
      imageUrl: "https://images.unsplash.com/photo-1571609860754-01cc6ed0ba89?w=400&h=400&fit=crop"
    },
    { 
      name: "The Jazz Quartet", 
      bio: "Modern jazz ensemble blending classic styles with contemporary sounds.",
      monthlyListeners: 450000,
      verified: false,
      imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&h=400&fit=crop"
    },
    { 
      name: "Nova", 
      bio: "Rising pop star known for catchy hooks and dynamic performances.",
      monthlyListeners: 4200000,
      verified: true,
      imageUrl: "https://images.unsplash.com/photo-1534385842125-8c9ad0bd123c?w=400&h=400&fit=crop"
    },
  ];

  const createdArtists = await db.insert(artists).values(artistData).returning();
  console.log(`Created ${createdArtists.length} artists`);

  // Create albums
  const albumData = [
    { 
      title: "Neon Nights", 
      artistId: createdArtists[0].id, 
      releaseYear: 2024,
      albumType: "album",
      imageUrl: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=400&h=400&fit=crop"
    },
    { 
      title: "Digital Dreams", 
      artistId: createdArtists[1].id, 
      releaseYear: 2024,
      albumType: "album",
      imageUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=400&fit=crop"
    },
    { 
      title: "Heartstrings", 
      artistId: createdArtists[2].id, 
      releaseYear: 2023,
      albumType: "album",
      imageUrl: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop"
    },
    { 
      title: "Street Poetry", 
      artistId: createdArtists[3].id, 
      releaseYear: 2024,
      albumType: "album",
      imageUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&h=400&fit=crop"
    },
    { 
      title: "Blue Notes", 
      artistId: createdArtists[4].id, 
      releaseYear: 2023,
      albumType: "album",
      imageUrl: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&h=400&fit=crop"
    },
    { 
      title: "Starlight", 
      artistId: createdArtists[5].id, 
      releaseYear: 2024,
      albumType: "album",
      imageUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&h=400&fit=crop"
    },
    { 
      title: "Echoes EP", 
      artistId: createdArtists[0].id, 
      releaseYear: 2024,
      albumType: "ep",
      imageUrl: "https://images.unsplash.com/photo-1619983081563-430f63602796?w=400&h=400&fit=crop"
    },
    { 
      title: "Sunrise Sessions", 
      artistId: createdArtists[1].id, 
      releaseYear: 2023,
      albumType: "album",
      imageUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop"
    },
  ];

  const createdAlbums = await db.insert(albums).values(albumData).returning();
  console.log(`Created ${createdAlbums.length} albums`);

  // Create songs
  const songData = [
    // Neon Nights album
    { title: "Midnight Drive", artistId: createdArtists[0].id, albumId: createdAlbums[0].id, genreId: createdGenres[0].id, duration: 245, trackNumber: 1, plays: 1200000, audioUrl: sampleAudioUrl },
    { title: "City Lights", artistId: createdArtists[0].id, albumId: createdAlbums[0].id, genreId: createdGenres[0].id, duration: 198, trackNumber: 2, plays: 980000, audioUrl: sampleAudioUrl },
    { title: "Neon Dreams", artistId: createdArtists[0].id, albumId: createdAlbums[0].id, genreId: createdGenres[0].id, duration: 267, trackNumber: 3, plays: 1500000, audioUrl: sampleAudioUrl },
    { title: "Electric Heart", artistId: createdArtists[0].id, albumId: createdAlbums[0].id, genreId: createdGenres[0].id, duration: 212, trackNumber: 4, plays: 750000, audioUrl: sampleAudioUrl },
    { title: "Sunset Boulevard", artistId: createdArtists[0].id, albumId: createdAlbums[0].id, genreId: createdGenres[0].id, duration: 289, trackNumber: 5, plays: 620000, audioUrl: sampleAudioUrl },

    // Digital Dreams album
    { title: "Synthwave", artistId: createdArtists[1].id, albumId: createdAlbums[1].id, genreId: createdGenres[3].id, duration: 324, trackNumber: 1, plays: 2100000, audioUrl: sampleAudioUrl },
    { title: "Cyber City", artistId: createdArtists[1].id, albumId: createdAlbums[1].id, genreId: createdGenres[3].id, duration: 278, trackNumber: 2, plays: 1800000, audioUrl: sampleAudioUrl },
    { title: "Future Pulse", artistId: createdArtists[1].id, albumId: createdAlbums[1].id, genreId: createdGenres[3].id, duration: 245, trackNumber: 3, plays: 1600000, audioUrl: sampleAudioUrl },
    { title: "Digital Horizon", artistId: createdArtists[1].id, albumId: createdAlbums[1].id, genreId: createdGenres[3].id, duration: 312, trackNumber: 4, plays: 1400000, audioUrl: sampleAudioUrl },
    { title: "Neon Grid", artistId: createdArtists[1].id, albumId: createdAlbums[1].id, genreId: createdGenres[3].id, duration: 267, trackNumber: 5, plays: 1200000, audioUrl: sampleAudioUrl },

    // Heartstrings album
    { title: "Love Song", artistId: createdArtists[2].id, albumId: createdAlbums[2].id, genreId: createdGenres[0].id, duration: 234, trackNumber: 1, plays: 890000, audioUrl: sampleAudioUrl },
    { title: "Broken Wings", artistId: createdArtists[2].id, albumId: createdAlbums[2].id, genreId: createdGenres[0].id, duration: 256, trackNumber: 2, plays: 720000, audioUrl: sampleAudioUrl },
    { title: "Forever Young", artistId: createdArtists[2].id, albumId: createdAlbums[2].id, genreId: createdGenres[0].id, duration: 198, trackNumber: 3, plays: 650000, audioUrl: sampleAudioUrl },
    { title: "Rain on Glass", artistId: createdArtists[2].id, albumId: createdAlbums[2].id, genreId: createdGenres[0].id, duration: 278, trackNumber: 4, plays: 580000, audioUrl: sampleAudioUrl },
    { title: "Wildfire", artistId: createdArtists[2].id, albumId: createdAlbums[2].id, genreId: createdGenres[0].id, duration: 245, trackNumber: 5, plays: 520000, audioUrl: sampleAudioUrl },

    // Street Poetry album
    { title: "Urban Jungle", artistId: createdArtists[3].id, albumId: createdAlbums[3].id, genreId: createdGenres[2].id, duration: 189, trackNumber: 1, plays: 3100000, isExplicit: true, audioUrl: sampleAudioUrl },
    { title: "Real Talk", artistId: createdArtists[3].id, albumId: createdAlbums[3].id, genreId: createdGenres[2].id, duration: 212, trackNumber: 2, plays: 2800000, isExplicit: true, audioUrl: sampleAudioUrl },
    { title: "City Streets", artistId: createdArtists[3].id, albumId: createdAlbums[3].id, genreId: createdGenres[2].id, duration: 234, trackNumber: 3, plays: 2500000, audioUrl: sampleAudioUrl },
    { title: "Flow State", artistId: createdArtists[3].id, albumId: createdAlbums[3].id, genreId: createdGenres[2].id, duration: 198, trackNumber: 4, plays: 2200000, audioUrl: sampleAudioUrl },
    { title: "Legacy", artistId: createdArtists[3].id, albumId: createdAlbums[3].id, genreId: createdGenres[2].id, duration: 267, trackNumber: 5, plays: 1900000, audioUrl: sampleAudioUrl },

    // Blue Notes album
    { title: "Midnight Jazz", artistId: createdArtists[4].id, albumId: createdAlbums[4].id, genreId: createdGenres[4].id, duration: 456, trackNumber: 1, plays: 450000, audioUrl: sampleAudioUrl },
    { title: "Smooth Groove", artistId: createdArtists[4].id, albumId: createdAlbums[4].id, genreId: createdGenres[4].id, duration: 389, trackNumber: 2, plays: 380000, audioUrl: sampleAudioUrl },
    { title: "Cool Breeze", artistId: createdArtists[4].id, albumId: createdAlbums[4].id, genreId: createdGenres[4].id, duration: 345, trackNumber: 3, plays: 320000, audioUrl: sampleAudioUrl },
    { title: "Blue Moon", artistId: createdArtists[4].id, albumId: createdAlbums[4].id, genreId: createdGenres[4].id, duration: 412, trackNumber: 4, plays: 290000, audioUrl: sampleAudioUrl },

    // Starlight album
    { title: "Shine Bright", artistId: createdArtists[5].id, albumId: createdAlbums[5].id, genreId: createdGenres[0].id, duration: 198, trackNumber: 1, plays: 4200000, audioUrl: sampleAudioUrl },
    { title: "Galaxy", artistId: createdArtists[5].id, albumId: createdAlbums[5].id, genreId: createdGenres[0].id, duration: 212, trackNumber: 2, plays: 3800000, audioUrl: sampleAudioUrl },
    { title: "Supernova", artistId: createdArtists[5].id, albumId: createdAlbums[5].id, genreId: createdGenres[0].id, duration: 234, trackNumber: 3, plays: 3500000, audioUrl: sampleAudioUrl },
    { title: "Cosmic Love", artistId: createdArtists[5].id, albumId: createdAlbums[5].id, genreId: createdGenres[0].id, duration: 256, trackNumber: 4, plays: 3200000, audioUrl: sampleAudioUrl },
    { title: "Infinity", artistId: createdArtists[5].id, albumId: createdAlbums[5].id, genreId: createdGenres[0].id, duration: 289, trackNumber: 5, plays: 2900000, audioUrl: sampleAudioUrl },

    // Echoes EP
    { title: "Echo Chamber", artistId: createdArtists[0].id, albumId: createdAlbums[6].id, genreId: createdGenres[9].id, duration: 234, trackNumber: 1, plays: 480000, audioUrl: sampleAudioUrl },
    { title: "Reverb", artistId: createdArtists[0].id, albumId: createdAlbums[6].id, genreId: createdGenres[9].id, duration: 198, trackNumber: 2, plays: 420000, audioUrl: sampleAudioUrl },
    { title: "Reflection", artistId: createdArtists[0].id, albumId: createdAlbums[6].id, genreId: createdGenres[9].id, duration: 267, trackNumber: 3, plays: 380000, audioUrl: sampleAudioUrl },

    // Sunrise Sessions
    { title: "Morning Light", artistId: createdArtists[1].id, albumId: createdAlbums[7].id, genreId: createdGenres[3].id, duration: 312, trackNumber: 1, plays: 920000, audioUrl: sampleAudioUrl },
    { title: "Dawn Patrol", artistId: createdArtists[1].id, albumId: createdAlbums[7].id, genreId: createdGenres[3].id, duration: 278, trackNumber: 2, plays: 850000, audioUrl: sampleAudioUrl },
    { title: "Golden Hour", artistId: createdArtists[1].id, albumId: createdAlbums[7].id, genreId: createdGenres[3].id, duration: 345, trackNumber: 3, plays: 780000, audioUrl: sampleAudioUrl },
    { title: "First Light", artistId: createdArtists[1].id, albumId: createdAlbums[7].id, genreId: createdGenres[3].id, duration: 289, trackNumber: 4, plays: 720000, audioUrl: sampleAudioUrl },
  ];

  const createdSongs = await db.insert(songs).values(songData).returning();
  console.log(`Created ${createdSongs.length} songs`);

  console.log("Database seeding complete!");
}
