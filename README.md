# StoriList

A unified personal media tracker for anime, comics, movies, series, and novels.

[Live Demo](https://storilist.vercel.app/)

## Overview

StoriList consolidates anime, comics, movies, series, and novels into a single tracking interface with format-specific progress metrics, personal ratings, and notes. The application is built for media enthusiasts who consume stories across different mediums and want to avoid maintaining separate single-purpose tracking apps. StoriList is an open-source, non-commercial personal portfolio project.

<!--
## Screenshots

| Discover | Library |
| --- | --- |
| ![Discover](docs/screenshots/discover.png) | ![Library](docs/screenshots/library.png) |
-->

## Features

- **Library and tracking:** Supports five media categories (Anime, Comics, Movies, Series, Novels) with format-specific progress tracking (episodes, chapters or volumes, runtime minutes, and pages). Users can organize items into four statuses (Planned, In Progress, Completed, Dropped), assign 1–10 personal ratings, and record notes up to 2,000 characters. Library modifications update optimistically in the user interface with automatic rollback if a server operation fails.
- **Discover:** Live catalogue discovery powered by The Movie Database (TMDB) for movies and series, MyAnimeList (MAL) for anime and comics, and Open Library for novels. Category, genre, and sorting filters synchronize directly with URL search parameters for bookmarkable and shareable views. The All tab interleaves results across active sources and renders non-blocking status notices if an upstream provider is degraded. MyAnimeList queries enforce family-friendly filtering by dropping content that is not rated white.
- **Title pages:** Dedicated server-rendered pages for every catalogue title with synopsis details, creators, studio or author information, community ratings, and related title recommendations. Title pages feature loading skeleton states, graceful error boundaries for provider outages, and strict 404 handling for unrecognized media identifiers.
- **Accounts and security:** Email and password authentication with unique username verification, secure password reset, protected route handling, and cookie-based sessions. Database access is governed by PostgreSQL Row-Level Security (RLS) policies ensuring users can only read and write their own library entries.
- **Polish:** Fully responsive layout across mobile and desktop displays, dark and light theme toggles, accessible dialogs and dropdown menus, dynamic social share preview cards, and dedicated in-app Privacy Policy and Attribution pages.

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript 5 |
| Database & Auth | Supabase (PostgreSQL, Supabase Auth, Row-Level Security) via `@supabase/ssr` |
| Validation | Zod |
| Styling & Icons | Tailwind CSS v4, Lucide React |
| Data Sources | The Movie Database (TMDB) API, MyAnimeList API, Open Library API |
| Hosting | Vercel |

## How It Works

- **Data model:** PostgreSQL stores data across three core tables. `public.media` contains catalogue records with provider source, external identifier, genres, and metadata. `public.library_entries` holds user tracking state (`status`, `current_progress`, `user_rating`, `notes`, `added_at`, `last_updated`) referencing `media(id)` with cascade deletion. `public.profiles` extends `auth.users` with unique usernames.
- **Provider integration layer:** Server-only provider modules (`src/lib/providers/`) isolate external API communication from client components. A centralized HTTP client (`src/lib/providers/http.ts`) handles request timeouts, exponential backoff retries on transient errors (HTTP 429, 503), rate-limit header parsing, and provider error classification. Media identifiers adhere to strict regular expression patterns (`tmdb-movie-<id>`, `tmdb-tv-<id>`, `mal-anime-<id>`, `mal-manga-<id>`, `ol-novel-<id>`).
- **Catalogue synchronization:** Client requests transmit only validated media identifiers. When an external title is tracked, the server fetches authoritative metadata directly from the provider and writes the record to `public.media` using a server-side Supabase service-role client. Titles in the database older than 30 days are scheduled for background re-validation via Next.js `after()` during title page visits.
- **Server actions and validation:** Library mutations execute via Next.js Server Actions with server-side Zod schema validation. The user identifier is extracted strictly from the verified session, preventing unauthorized writes.
- **Row-Level Security:** PostgreSQL RLS policies enforce access control on `library_entries` so authenticated users can only select, insert, update, or delete their own rows. Catalogue writes require service-role privileges.
- **Streaming Discover:** Discover is structured as an async React Server Component. Validated URL parameters drive data fetching wrapped inside React `<Suspense>` boundaries with skeleton placeholders.
- **Optimistic client state:** A client-side React Context (`LibraryContext`) manages library state. User actions apply immediate optimistic updates to the UI, reverting cleanly if the backing server action returns an error.

```mermaid
flowchart TD
    Client["Client Browser<br/>(React 19 / Context)"]
    ServerAction["Next.js Server Actions<br/>(Session Verification & Zod)"]
    Providers["External Providers<br/>(TMDB / MAL / Open Library)"]
    DB["Supabase PostgreSQL<br/>(RLS & Service Role)"]

    Client -->|"Optimistic update & action call"| ServerAction
    ServerAction -->|"Fetch metadata if untracked"| Providers
    ServerAction -->|"Upsert catalogue via service-role"| DB
    ServerAction -->|"Upsert library entry (User RLS)"| DB
    ServerAction -.->|"Success or rollback on error"| Client
```

## Data Sources & Credits

- **The Movie Database (TMDB):** This product uses the TMDB API but is not endorsed or certified by TMDB. Movie and series information, posters, release dates, runtime minutes, and credit details are provided through the TMDB REST API.
- **MyAnimeList:** Anime and manga information is provided via the MyAnimeList API. StoriList is an unofficial, non-commercial personal project and is not affiliated with or endorsed by MyAnimeList.
- **Open Library:** Book and novel information, authors, page counts, and cover images are provided through the Open Library and Internet Archive APIs. StoriList is a non-commercial, personal project and is not affiliated with or endorsed by Open Library or the Internet Archive.

For detailed third-party attribution and fair-use information, visit the in-app [About](https://storilist.vercel.app/about) page. For data handling practices, visit the in-app [Privacy Policy](https://storilist.vercel.app/privacy) page.

## Getting Started

### Prerequisites

- Node.js 20.9 or later
- npm
- A free [Supabase](https://supabase.com/) project
- Personal API credentials from upstream providers (users must supply their own credentials):
  - A [TMDB](https://www.themoviedb.org/) account and API Read Access Token
  - A [MyAnimeList](https://myanimelist.net/apiconfig) account and API Client ID
  - A valid contact email address for Open Library API requests

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/akumasan-07/storilist.git
   cd storilist
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Copy `.env.example` to `.env.local` and configure the values listed below:
   ```bash
   cp .env.example .env.local
   ```

### Environment Variables

| Variable | Required | Secret | Description | Where to Obtain |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | No | Supabase project URL | Supabase Dashboard > Project Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | No | Supabase anonymous public API key | Supabase Dashboard > Project Settings > API |
| `NEXT_PUBLIC_SITE_URL` | No | No | Canonical origin for auth redirects (default: `http://localhost:3000`) | Production hosting URL |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | No | Public contact email shown on `/privacy`, `/about`, and footer | App administrator email |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | **Yes** | Supabase service-role secret key for backend catalogue upserts | Supabase Dashboard > Project Settings > API |
| `TMDB_READ_ACCESS_TOKEN` | Yes | **Yes** | TMDB API v4 Read Access Token | TMDB Account Settings > API |
| `MAL_CLIENT_ID` | Yes | **Yes** | MyAnimeList API Client ID | MyAnimeList API Panel (`myanimelist.net/apiconfig`) |
| `OPEN_LIBRARY_CONTACT_EMAIL` | Yes | **Yes** | Contact email sent in Open Library `User-Agent` header | Developer email address |

Never commit `.env.local` or expose server-side secret keys to client components.

### Database Setup

In your Supabase project dashboard, navigate to the **SQL Editor** and execute the migration files located in [`supabase/migrations/`](supabase/migrations) in sequential order:

1. [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql): Core tables (`media`, `profiles`, `library_entries`), indexes, trigger functions, and RLS policies.
2. [`supabase/migrations/0002_username.sql`](supabase/migrations/0002_username.sql): Unique username constraint and profile creation trigger logic.
3. [`supabase/migrations/0003_external_media.sql`](supabase/migrations/0003_external_media.sql): External provider tracking columns (`source`, `external_id`, `fetched_at`) and unique indexing for catalogue upserts.
4. [`supabase/migrations/0004_release_status_upcoming.sql`](supabase/migrations/0004_release_status_upcoming.sql): Extends the media `release_status` check constraint to support upcoming releases.
5. [`supabase/migrations/0005_openlibrary_source.sql`](supabase/migrations/0005_openlibrary_source.sql): Adds `pages` to the progress unit constraint and registers `openlibrary` as a valid provider source.
6. [`supabase/migrations/0006_media_rating_precision.sql`](supabase/migrations/0006_media_rating_precision.sql): Updates `media.rating` precision to `numeric(4,2)` for unrounded scores.

For additional database details, refer to the [Supabase Setup Guide](supabase/README.md).

Next, navigate to **Authentication -> URL Configuration** in the Supabase dashboard. Set the **Site URL** to `http://localhost:3000` (or your production URL) and add `http://localhost:3000/**` to the **Redirect URLs**.

### Development & Build Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts the local development server at `http://localhost:3000` |
| `npm run lint` | Runs ESLint to verify code quality and style compliance |
| `npm run build` | Generates an optimized production build |
| `npm run start` | Runs the production build locally |

## Project Structure

```text
storilist/
├── public/                 # Static assets, SVG icons, TMDB logo, and fallback posters
├── src/
│   ├── app/                # Next.js App Router routes, pages, layouts, and server actions
│   │   ├── actions/        # Server actions for auth and library operations (Zod-validated)
│   │   ├── discover/       # Discover page (streaming server component with search filters)
│   │   ├── library/        # Personal library dashboard with filter and sorting controls
│   │   ├── title/          # Dynamic media title pages ([id]) with metadata and related titles
│   │   ├── about/          # Data provider credits and attribution page
│   │   └── privacy/        # Privacy policy and contact information page
│   ├── components/         # React components organized by route and domain
│   │   ├── auth/           # Login, sign-up, and password recovery forms
│   │   ├── discover/       # Filter bar, search input, catalogue grid, and card components
│   │   ├── home/           # Landing page hero, featured carousel, and preview sections
│   │   ├── library/        # Library grid, entry cards, log update modal, and status filters
│   │   └── title/          # Title hero, metadata sidebar, tracking controls, and related list
│   ├── context/            # React context providers (LibraryContext with optimistic updates)
│   ├── hooks/              # Custom React hooks (debouncing, theme controls)
│   ├── lib/
│   │   ├── db/             # Server-side Supabase database queries and mutations
│   │   ├── providers/      # External API clients (TMDB, MyAnimeList, Open Library, HTTP retry)
│   │   ├── supabase/       # Supabase client factories (browser, server, admin, proxy)
│   │   └── validation/     # Zod validation schemas for forms and server actions
│   └── types/              # TypeScript definitions for media, library entries, and auth
├── supabase/
│   ├── migrations/         # Numbered SQL schema migrations and Row-Level Security rules
│   └── README.md           # Database setup and migration instructions
└── .env.example            # Template for required and optional environment variables
```

## License & Non-Commercial Notice

Personal portfolio project, all rights reserved.

StoriList is strictly non-commercial. The application contains zero advertisements, engages in no monetization or data brokerage, and accesses third-party APIs strictly in accordance with their respective non-commercial developer terms.
