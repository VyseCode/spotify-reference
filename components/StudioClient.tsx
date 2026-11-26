"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Cover } from "@/components/Cover";
import { formatDuration } from "@/lib/format";
import type { AlbumDTO, ArtistDTO, TrackDTO } from "@/lib/types";

type Result = { error: string; message: string };

async function mutate(url: string, method: string, body: unknown): Promise<Result> {
  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) return { error: data.error ?? "Request failed", message: "" };
    return { error: "", message: "Saved" };
  } catch {
    return { error: "Unable to reach the server", message: "" };
  }
}

function Field({
  label,
  name,
  defaultValue = "",
  type = "text",
  required = false,
  placeholder = "",
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block text-xs text-[#b3b3b3]">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-[#3e3e3e] bg-[#282828] px-3 py-2 text-sm text-white outline-none focus:border-[#1db954]"
      />
    </label>
  );
}

function Notice({ result }: { result: Result }) {
  if (!result.error && !result.message) return null;
  return (
    <p
      role={result.error ? "alert" : "status"}
      className={`mt-3 rounded px-3 py-2 text-xs ${result.error ? "bg-[#3a1a1a] text-[#ff8a8a]" : "bg-[#1db954]/15 text-[#1ed760]"}`}
    >
      {result.error || result.message}
    </p>
  );
}

export function StudioClient({
  artist,
  albums,
  tracks,
}: {
  artist: ArtistDTO | null;
  albums: AlbumDTO[];
  tracks: TrackDTO[];
}) {
  const router = useRouter();
  const [result, setResult] = useState<Result>({ error: "", message: "" });

  async function submit(
    event: React.FormEvent<HTMLFormElement>,
    url: string,
    method: string,
    build: (form: FormData) => unknown,
  ) {
    event.preventDefault();
    setResult({ error: "", message: "" });
    const outcome = await mutate(url, method, build(new FormData(event.currentTarget)));
    setResult(outcome);
    if (!outcome.error) router.refresh();
  }

  const trackForm = (albumId: string, track?: TrackDTO) => (
    <form
      onSubmit={(event) =>
        submit(event, track ? `/api/tracks/${track.id}` : "/api/tracks", track ? "PATCH" : "POST", (form) => ({
          artistId: artist?.id,
          albumId: String(form.get("albumId") ?? albumId),
          title: String(form.get("title") ?? ""),
          duration: Number(form.get("duration")),
          trackNumber: Number(form.get("trackNumber")),
          audioUrl: String(form.get("audioUrl") ?? ""),
        }))
      }
      className="grid gap-2 rounded-lg bg-white/5 p-3 sm:grid-cols-2 lg:grid-cols-5"
    >
      <Field label="Title" name="title" defaultValue={track?.title} required />
      <Field label="Album" name="albumId" defaultValue={albumId} />
      <Field label="Track #" name="trackNumber" type="number" defaultValue={track?.trackNumber ?? 1} required />
      <Field label="Duration (s)" name="duration" type="number" defaultValue={track?.duration ?? 180} required />
      <Field label="Audio URL" name="audioUrl" type="url" defaultValue={track?.audioUrl ?? "https://example.com/audio/new.mp3"} required />
      <button
        type="submit"
        className="rounded-full bg-[#1db954] px-4 py-2 text-xs font-bold text-black hover:bg-[#1ed760] sm:col-span-2 lg:col-span-5"
      >
        {track ? "Save track" : "Add track"}
      </button>
    </form>
  );

  if (!artist) {
    return (
      <section className="max-w-2xl rounded-xl bg-[#181818] p-6">
        <h2 className="text-xl font-bold">Create your artist profile</h2>
        <p className="mt-1 text-sm text-[#b3b3b3]">
          You need an artist profile before you can publish albums and tracks.
        </p>
        <form
          className="mt-5 space-y-3"
          onSubmit={(event) =>
            submit(event, "/api/artists", "POST", (form) => ({
              name: String(form.get("name") ?? ""),
              bio: String(form.get("bio") ?? ""),
              genres: String(form.get("genres") ?? "")
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            }))
          }
        >
          <Field label="Artist name" name="name" required placeholder="Your stage name" />
          <Field label="Bio" name="bio" placeholder="A short artist bio" />
          <Field label="Genres (comma separated)" name="genres" placeholder="Indie, Electronic" />
          <button type="submit" className="rounded-full bg-[#1db954] px-6 py-2.5 text-sm font-bold text-black hover:bg-[#1ed760]">
            Create profile
          </button>
        </form>
        <Notice result={result} />
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <Notice result={result} />

      <section className="flex flex-col gap-5 rounded-xl bg-[#181818] p-5 sm:flex-row sm:items-start">
        <Cover seed={artist.id} label={artist.name} className="h-32 w-32" rounded="rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-[#1db954]">Your artist profile</p>
          <h2 className="mt-1 text-2xl font-extrabold">{artist.name}</h2>
          <p className="mt-1 text-sm text-[#b3b3b3]">{artist.bio || "No bio yet."}</p>
          <p className="mt-2 text-xs text-[#888]">
            {artist.albumsCount} albums · {artist.tracksCount} tracks · {artist.followersCount} followers
          </p>
          <details className="mt-3 group">
            <summary className="cursor-pointer text-xs font-semibold text-[#1db954] hover:underline">
              Edit profile
            </summary>
            <form
              className="mt-3 space-y-2"
              onSubmit={(event) =>
                submit(event, `/api/artists/${artist.id}`, "PATCH", (form) => ({
                  name: String(form.get("name") ?? ""),
                  bio: String(form.get("bio") ?? ""),
                  genres: String(form.get("genres") ?? "")
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                }))
              }
            >
              <Field label="Artist name" name="name" defaultValue={artist.name} required />
              <Field label="Bio" name="bio" defaultValue={artist.bio} />
              <Field label="Genres" name="genres" defaultValue={artist.genres.join(", ")} />
              <button type="submit" className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black hover:bg-[#1ed760]">
                Save profile
              </button>
            </form>
          </details>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Albums</h2>
        <form
          onSubmit={(event) =>
            submit(event, "/api/albums", "POST", (form) => ({
              artistId: artist.id,
              title: String(form.get("title") ?? ""),
              releaseYear: Number(form.get("releaseYear")),
            }))
          }
          className="grid gap-2 rounded-xl bg-[#181818] p-4 sm:grid-cols-3"
        >
          <Field label="Album title" name="title" required placeholder="New album" />
          <Field label="Release year" name="releaseYear" type="number" defaultValue={new Date().getFullYear()} required />
          <button type="submit" className="self-end rounded-full bg-[#1db954] px-4 py-2 text-xs font-bold text-black hover:bg-[#1ed760]">
            Add album
          </button>
        </form>
        {albums.length === 0 ? (
          <p className="mt-3 rounded-lg bg-white/5 p-5 text-sm text-[#b3b3b3]">No albums yet.</p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => (
              <div key={album.id} className="rounded-xl bg-[#181818] p-4">
                <div className="flex items-center gap-3">
                  <Cover seed={album.id} label={album.title} className="h-14 w-14" />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{album.title}</p>
                    <p className="text-xs text-[#b3b3b3]">{album.releaseYear} · {album.tracksCount} tracks</p>
                  </div>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs text-[#1db954] hover:underline">Edit album</summary>
                  <form
                    className="mt-2 space-y-2"
                    onSubmit={(event) =>
                      submit(event, `/api/albums/${album.id}`, "PATCH", (form) => ({
                        title: String(form.get("title") ?? ""),
                        releaseYear: Number(form.get("releaseYear")),
                      }))
                    }
                  >
                    <Field label="Title" name="title" defaultValue={album.title} required />
                    <Field label="Year" name="releaseYear" type="number" defaultValue={album.releaseYear} required />
                    <button type="submit" className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black">
                      Save
                    </button>
                  </form>
                </details>
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-[#1db954] hover:underline">Add track</summary>
                  <div className="mt-2">{trackForm(album.id)}</div>
                </details>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Tracks</h2>
        <details className="rounded-xl bg-[#181818] p-4">
          <summary className="cursor-pointer text-sm font-semibold text-[#1db954] hover:underline">
            Add a single (no album)
          </summary>
          <div className="mt-3">{trackForm("")}</div>
        </details>
        {tracks.length === 0 ? (
          <p className="mt-3 rounded-lg bg-white/5 p-5 text-sm text-[#b3b3b3]">No tracks yet.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {tracks.map((track) => (
              <details key={track.id} className="rounded-lg bg-[#181818] p-3">
                <summary className="flex cursor-pointer items-center gap-3 text-sm">
                  <Cover seed={track.id} label={track.title.slice(0, 1)} className="h-10 w-10" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{track.title}</span>
                  <span className="text-xs text-[#888]">{formatDuration(track.duration)}</span>
                  <span className="text-xs text-[#1db954]">Edit</span>
                </summary>
                <div className="mt-3">{trackForm(track.albumId ?? "", track)}</div>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
