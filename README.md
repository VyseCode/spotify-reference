# Spotify Reference

A reference implementation inspired by **Spotify**. It models artist/listener roles, a music catalog, playlists, follows, a liked-tracks library, browsing/search and a persistent client-side player in a Spotify-inspired dark UI.

Built with Next.js 16 App Router, React 19, Tailwind CSS 4, TypeScript, MongoDB + Mongoose, bcryptjs, `jose` JWT in an HTTP-only cookie, and zod.

## Features

- **Accounts and roles** — register as a listener or artist, login/logout, session `/me`, guarded pages.
- **Catalog** — artist profiles, albums and tracks; artist accounts create and update their own catalog from the studio dashboard.
- **Playlists** — create, rename, delete, public/private visibility, add/remove tracks, reorder, duplicate protection, featured playlists.
- **Engagement** — follow artists with atomic follower counts, like tracks, recently played history with atomic play counts.
- **Discovery** — paginated lists, filtering, sorting, and unified track/artist/album search.
- **Player** — client-side play/pause, next/previous, shuffle, repeat, queue, simulated progress, and state persisted in `localStorage`. Audio sources are placeholders.
- **UI** — dark sidebar layout, responsive cards, skeleton loading states, empty states, accessible labels and focus rings.

## Setup

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

MongoDB must be running locally (or point `MONGODB_URI` at a reachable instance). The app runs on port 3000 in development; use `npm run start -- -p 3213` for the reference port.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/spotify_ref` | MongoDB connection string |
| `JWT_SECRET` | dev placeholder | HS256 secret for session cookies — set a long random value in production |

### Seed

```bash
npm run seed
```

Creates indexes and **wipes only the `spotify_ref` database**, then inserts 6 users, 3 artist profiles, 6 albums, 24 tracks, 5 playlists (public, private and empty), follows, likes and history entries. It is re-runnable. All passwords are `password123`.

### Demo accounts

| Email | Role |
| --- | --- |
| `alex@example.com` | Listener (demo) |
| `nova@example.com` | Artist — Nova Vale |
| `kairo@example.com` | Artist — Kairo Sound |
| `luna@example.com` | Artist — Luna Bloom |
| `priya@example.com`, `marcus@example.com` | Listeners |

## Local deployment

```bash
npm run build && npm start
npm run start -- -p 3213
```

Set `MONGODB_URI` and `JWT_SECRET` in the deployment environment. For a public deployment, serve over HTTPS so the `secure` session cookie is sent.

## Pages

`/`, `/login`, `/register`, `/home`, `/search`, `/playlists`, `/playlist/[id]`, `/artist/[id]`, `/album/[id]`, `/library`, `/profile`, `/studio`, plus a custom 404 page.

## API endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | — | Register; duplicate email returns 409 |
| POST | `/api/auth/login` | — | Login and set session cookie |
| POST | `/api/auth/logout` | — | Clear session cookie |
| GET | `/api/auth/me` | — | Current user or `{ user: null }` |
| GET | `/api/artists` | — | List/search artists; `q`, `sort`, `page`, `limit` |
| POST | `/api/artists` | Artist | Create one artist profile per artist account |
| GET | `/api/artists/[id]` | — | Artist detail with counts and follow state |
| PATCH | `/api/artists/[id]` | Owner | Update artist profile |
| GET | `/api/albums` | — | List albums; `q`, `artist`, `sort`, `page`, `limit` |
| POST | `/api/albums` | Artist | Add album to own artist profile |
| GET | `/api/albums/[id]` | — | Album detail with tracks |
| PATCH | `/api/albums/[id]` | Owner | Update album |
| GET | `/api/tracks` | — | List tracks; `q`, `album`, `artist`, `sort`, `page`, `limit` |
| POST | `/api/tracks` | Artist | Add track; validates audio URL |
| GET | `/api/tracks/[id]` | — | Track detail |
| PATCH | `/api/tracks/[id]` | Owner | Update track and album assignment |
| GET | `/api/playlists` | — | Public playlists, or `scope=mine` when signed in |
| POST | `/api/playlists` | User | Create playlist |
| GET | `/api/playlists/featured` | — | Featured public playlists; `limit` |
| GET | `/api/playlists/[id]` | Owner if private | Playlist detail |
| PATCH | `/api/playlists/[id]` | Owner | Rename, set description, toggle visibility |
| DELETE | `/api/playlists/[id]` | Owner | Delete playlist |
| POST | `/api/playlists/[id]/tracks` | Owner | Add track; `trackId`, optional `position`; duplicate → 409 |
| DELETE | `/api/playlists/[id]/tracks/[trackId]` | Owner | Remove track |
| PATCH | `/api/playlists/[id]/reorder` | Owner | Move track; `from`, `to`; out of range → 400 |
| GET | `/api/follows` | User | Followed artists; `page`, `limit` |
| POST | `/api/follows/[artistId]` | User | Follow; self → 400, duplicate → 409 |
| DELETE | `/api/follows/[artistId]` | User | Unfollow |
| GET | `/api/library/tracks` | User | Liked tracks; `page`, `limit` |
| POST | `/api/library/tracks/[trackId]` | User | Like a track |
| DELETE | `/api/library/tracks/[trackId]` | User | Unlike a track |
| GET | `/api/history` | User | Recently played tracks; `limit` |
| POST | `/api/history` | User | Record play; increments play count |
| GET | `/api/search` | — | Unified search; `q`, `type`, `page`, `limit` |

## Verification

```bash
npm run lint
npm run typecheck
npm run build
npm run seed
npm run start -- -p 3213
```

The reference verification pass covers authentication status codes, every list endpoint (pagination/filter/sort/empty), every mutation (success, 400, 401/403, 404), the playlist happy path and every assignment edge case, plus all page statuses (200/307/404).

## Known limitations

- Audio URLs are placeholders; playback progress is simulated client-side rather than decoded from real audio.
- Queue and player settings live in browser `localStorage`, so they are per-device.
- Search uses escaped case-insensitive regex matching rather than weighted full-text ranking.
- No cover-art uploads, email verification, OAuth, or catalog deletion endpoints.
- The default JWT secret is a development placeholder and must be replaced before deployment.
