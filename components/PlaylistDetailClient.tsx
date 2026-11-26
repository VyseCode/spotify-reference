"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Cover } from "@/components/Cover";
import { PlayAllButton, PlayButton } from "@/components/PlayButton";
import { CheckIcon, LockIcon, TrashIcon } from "@/components/Icons";
import { formatDuration } from "@/lib/format";
import type { PlaylistDTO, TrackDTO } from "@/lib/types";

export function PlaylistDetailClient({
  playlist: initial,
  availableTracks,
  isOwner,
}: {
  playlist: PlaylistDTO;
  availableTracks: TrackDTO[];
  isOwner: boolean;
}) {
  const router = useRouter();
  const [playlist, setPlaylist] = useState(initial);
  const [query, setQuery] = useState("");
  const [name, setName] = useState(initial.name);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const candidates = useMemo(() => {
    const term = query.trim().toLowerCase();
    const existing = new Set(playlist.tracks.map((track) => track.id));
    return availableTracks
      .filter((track) => !existing.has(track.id))
      .filter(
        (track) =>
          !term ||
          track.title.toLowerCase().includes(term) ||
          track.artistName.toLowerCase().includes(term),
      )
      .slice(0, 8);
  }, [availableTracks, playlist.tracks, query]);

  async function run(url: string, method: string, body: unknown, success: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { playlist?: PlaylistDTO; error?: string };
      if (!response.ok || !data.playlist) {
        setError(data.error ?? "Request failed");
        return;
      }
      setPlaylist(data.playlist);
      if (success) setName(data.playlist.name);
      router.refresh();
    } catch {
      setError("Unable to reach the server");
    } finally {
      setBusy(false);
    }
  }

  async function removePlaylist() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/playlists/${playlist.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Request failed");
        setBusy(false);
        return;
      }
      router.push("/playlists?scope=mine");
      router.refresh();
    } catch {
      setError("Unable to reach the server");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-7">
      {error && (
        <p role="alert" className="rounded-md bg-[#3a1a1a] px-4 py-2 text-sm text-[#ff8a8a]">
          {error}
        </p>
      )}

      <section className="flex flex-col gap-5 rounded-xl bg-gradient-to-b from-[#333] to-[#181818] p-5 sm:flex-row sm:items-end">
        <Cover seed={playlist.id} label={playlist.name} className="h-44 w-44" rounded="rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-white">
            {playlist.isPublic ? "Public playlist" : <><LockIcon className="h-3.5 w-3.5" /> Private playlist</>}
          </p>
          <h1 className="mt-1 break-words text-3xl font-extrabold tracking-tight sm:text-5xl">
            {playlist.name}
          </h1>
          <p className="mt-2 text-sm text-[#d0d0d0]">{playlist.description || "No description."}</p>
          <p className="mt-2 text-xs text-[#b3b3b3]">
            By {playlist.ownerName || "a listener"} · {playlist.trackCount} tracks
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <PlayAllButton tracks={playlist.tracks} />
        {isOwner && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(`/api/playlists/${playlist.id}`, "PATCH", { isPublic: !playlist.isPublic }, "")
              }
              className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white"
            >
              Make {playlist.isPublic ? "private" : "public"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={removePlaylist}
              className="flex items-center gap-1 rounded-full border border-[#5a2323] px-4 py-2 text-xs font-bold text-[#ff8a8a] hover:border-[#ff8a8a]"
            >
              <TrashIcon className="h-4 w-4" /> Delete playlist
            </button>
          </>
        )}
      </div>

      {isOwner && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void run(`/api/playlists/${playlist.id}`, "PATCH", { name }, "renamed");
          }}
          className="flex flex-wrap items-end gap-3 rounded-xl bg-[#181818] p-4"
        >
          <label className="min-w-0 flex-1 text-xs text-[#b3b3b3]">
            Rename playlist
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={100}
              className="mt-1 w-full rounded-md border border-[#3e3e3e] bg-[#282828] px-3 py-2 text-sm text-white outline-none focus:border-[#1db954]"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black hover:bg-[#1ed760]"
          >
            <span className="inline-flex items-center gap-1"><CheckIcon className="h-4 w-4" /> Save name</span>
          </button>
        </form>
      )}

      <section className="rounded-xl bg-[#181818] p-3 sm:p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-bold">Songs</h2>
          <span className="text-xs text-[#888]">{playlist.trackCount} tracks</span>
        </div>
        {playlist.tracks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#333] px-5 py-10 text-center text-sm text-[#b3b3b3]">
            This playlist is empty. Add a track below to get started.
          </div>
        ) : (
          <ol className="divide-y divide-[#282828]">
            {playlist.tracks.map((track, index) => (
              <li key={`${track.id}-${index}`} className="flex items-center gap-2 py-2">
                <span className="w-5 text-right text-xs tabular-nums text-[#888]">{index + 1}</span>
                <PlayButton
                  track={track}
                  queue={playlist.tracks}
                  label={`Play ${track.title}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#b3b3b3] hover:bg-white/10 hover:text-white"
                />
                <Cover seed={track.id} label={track.title.slice(0, 1)} className="h-10 w-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{track.title}</p>
                  <Link href={`/artist/${track.artistId}`} className="truncate text-xs text-[#b3b3b3] hover:text-white hover:underline">
                    {track.artistName}
                  </Link>
                </div>
                <span className="hidden text-xs tabular-nums text-[#888] sm:block">
                  {formatDuration(track.duration)}
                </span>
                {isOwner && (
                  <>
                    <button
                      type="button"
                      disabled={busy || index === 0}
                      onClick={() =>
                        run(`/api/playlists/${playlist.id}/reorder`, "PATCH", { from: index, to: index - 1 }, "")
                      }
                      aria-label={`Move ${track.title} up`}
                      className="rounded px-2 text-sm text-[#b3b3b3] hover:bg-white/10 hover:text-white disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={busy || index === playlist.tracks.length - 1}
                      onClick={() =>
                        run(`/api/playlists/${playlist.id}/reorder`, "PATCH", { from: index, to: index + 1 }, "")
                      }
                      aria-label={`Move ${track.title} down`}
                      className="rounded px-2 text-sm text-[#b3b3b3] hover:bg-white/10 hover:text-white disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        run(`/api/playlists/${playlist.id}/tracks/${track.id}`, "DELETE", {}, "")
                      }
                      aria-label={`Remove ${track.title}`}
                      className="rounded px-2 text-[#b3b3b3] hover:bg-white/10 hover:text-[#ff8a8a]"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      {isOwner && (
        <section className="rounded-xl bg-[#181818] p-4 sm:p-5">
          <h2 className="text-lg font-bold">Add tracks</h2>
          <input
            aria-label="Find a track to add"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your catalog by title or artist"
            className="mt-3 w-full rounded-md border border-[#3e3e3e] bg-[#282828] px-3 py-2 text-sm outline-none placeholder:text-[#777] focus:border-[#1db954]"
          />
          {candidates.length === 0 ? (
            <p className="mt-3 text-sm text-[#888]">
              {query ? "No matching tracks available." : "No more tracks to add."}
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#282828]">
              {candidates.map((track) => (
                <li key={track.id} className="flex items-center gap-3 py-2">
                  <Cover seed={track.id} label={track.title.slice(0, 1)} className="h-9 w-9" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{track.title}</p>
                    <p className="truncate text-xs text-[#888]">{track.artistName}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      run(`/api/playlists/${playlist.id}/tracks`, "POST", { trackId: track.id }, "")
                    }
                    className="rounded-full bg-[#1db954] px-3 py-1.5 text-xs font-bold text-black hover:bg-[#1ed760]"
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
