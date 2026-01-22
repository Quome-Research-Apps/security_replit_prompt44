# Wavelength - Music Streaming Application

## Overview

Wavelength is a Spotify-inspired music streaming web application built with a React frontend and Express backend. The application allows users to stream music, create playlists, discover artists, and manage their music library. It features a freemium model with free tier limitations (ad-supported, limited skips) and premium tier benefits (unlimited skips, no ads).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state, React Context for player state
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom dark theme (Spotify-inspired)
- **Build Tool**: Vite with HMR support

Key frontend patterns:
- Page components in `client/src/pages/` handle route-level logic
- Reusable components in `client/src/components/`
- Custom hooks in `client/src/hooks/` for auth and mobile detection
- Player context (`PlayerContext.tsx`) manages global audio playback state
- API requests use fetch with credentials for session-based auth

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Replit Auth (OpenID Connect) with Passport.js
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple

Key backend patterns:
- Routes registered in `server/routes.ts` with RESTful API design
- Storage layer in `server/storage.ts` abstracts database operations
- Auth integration in `server/replit_integrations/auth/` handles OIDC flow
- Schema definitions in `shared/schema.ts` using Drizzle with Zod validation

### Data Models
Core entities defined in `shared/schema.ts`:
- **Users/Sessions**: Authentication tables for Replit Auth
- **UserProfiles**: Premium status, skip limits, playback tracking
- **Artists**: Music artists with bio, image, monthly listeners
- **Albums**: Collections of songs with artist relationship
- **Songs**: Individual tracks with audio URLs and metadata
- **Playlists**: User-created collections with song relationships
- **Genres**: Music categories for discovery

### API Structure
RESTful endpoints under `/api/`:
- `/api/auth/*`: Authentication routes (login, logout, user info)
- `/api/profile`: User profile and premium status
- `/api/profile/upgrade`: Upgrade user to premium tier
- `/api/profile/downgrade`: Downgrade user to free tier
- `/api/profile/skip`: Record skip action (decrements skips for free users, returns 429 if no skips remaining)
- `/api/home`: Homepage data aggregation
- `/api/search`: Music search functionality
- `/api/artists/:id`: Artist details and follow actions
- `/api/albums/:id`: Album details and songs
- `/api/playlists`: CRUD operations for playlists
- `/api/liked-songs`: User's liked songs management
- `/api/library`: User's library (playlists, liked songs count)

### Tier Enforcement
Free users:
- 6 skips per hour (resets after 1 hour)
- Ads play every 4 songs (3 second ad screen)
- Skip buttons disabled when no skips remaining
- Server returns 429 if skip attempted with no remaining skips

Premium users:
- Unlimited skips
- No ads
- High quality audio (UI indication)

## External Dependencies

### Database
- **PostgreSQL**: Primary data store via `DATABASE_URL` environment variable
- **Drizzle ORM**: Schema management and type-safe queries
- **Drizzle Kit**: Database migrations (`npm run db:push`)

### Authentication
- **Replit Auth**: OpenID Connect provider
- **Passport.js**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### Frontend Libraries
- **@tanstack/react-query**: Data fetching and caching
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library
- **react-hook-form + zod**: Form handling with validation

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption
- `ISSUER_URL`: Replit Auth OIDC issuer (defaults to Replit)
- `REPL_ID`: Replit environment identifier

### Build and Development
- Development: `npm run dev` (tsx + Vite dev server)
- Production build: `npm run build` (esbuild + Vite)
- Database sync: `npm run db:push`