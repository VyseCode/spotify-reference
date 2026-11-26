"use client";

import Link from "next/link";
import { useState } from "react";
import { HeartIcon, PlayIcon } from "@/components/Icons";
import { formatCount, formatDuration } from "@/lib/format";
import { usePlayer } from "@/components/PlayerProvider";
import type { TrackDTO } from "@/lib/types";

export function TrackList({
  tracks,
  numbered = false,
  showAlbum = true,
  showPlays = false,
}: {
  tracks: TrackDTO[];
  numbered?: boolean;
  showAlbum?: boolean;
  showPlays?: boolean;
}) {
  const player = usePlayer();
  const [liked, setLiked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(tracks.map((track) => [track.id, track.likedByMe])),
  );
  const [busy, setBusy] = useState("");

  async function toggleLike(track: TrackDTO) {
    if (busy) return;
    setBusy(track.id);
    const wasLiked = liked[track.id] ?? false;
    setLiked((current) => ({ ...current, [track.id]: !wasLiked }));
    try {
      const response = await fetch(`/api/library/tracks/${track.id}`, {
        method: wasLiked ? "DELETE" : "POST",
      });
      if (!response.ok) {
        setLiked((current) => ({ ...current, [track.id]: wasLiked }));
      }
    } catch {
      setLiked((current) => ({ ...current, [track.id]: wasLiked }));
    } finally {
      setBusy("");
    }
  }

  if (tracks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#333] px-5 py-10 text-center text-sm text-[#b3b3b3]">
        No tracks here yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="border-b border-[#282828] text-xs uppercase tracking-wide text-[#888]">
            <th className="w-10 py-2 font-normal">#</th>
            <th className="py-2 font-normal">Title</th>
            {showAlbum && <th className="hidden py-2 font-normal sm:table-cell">Album</th>}
            {showPlays && <th className="hidden py-2 text-right font-normal md:table-cell">Plays</th>}
            <th className="w-12 py-2" />
            <th className="w-14 py-2 text-right font-normal">Time</th>
          </tr>
        </thead>
        <tbody>
          {tracks.map((track, index) => (
            <tr
              key={track.id}
              className="group border-b border-[#202020] hover:bg-white/5"
              onDoubleClick={() => player.playTrack(track, tracks)}
            >
              <td className="py-2.5 text-[#888]">
                <span className="group-hover:hidden">
                  {numbered ? index + 1 : <PlayIcon className="h-3.5 w-3.5" />}
                </span>
                <button
                  type="button"
                  onClick={() => player.playTrack(track, tracks)}
                  aria-label={`Play ${track.title}`}
                  className="hidden text-white group-hover:inline-block"
                >
                  <PlayIcon className="h-3.5 w-3.5" />
                </button>
              </td>
              <td className="py-2.5">
                <div className="flex items-center gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{track.title}</p>
                    <Link
                      href={`/artist/${track.artistId}`}
                      className="truncate text-xs text-[#b3b3b3] hover:text-white hover:underline"
                    >
                      {track.artistName}
                    </Link>
                  </div>
                </div>
              </td>
              {showAlbum && (
                <td className="hidden py-2.5 text-xs text-[#b3b3b3] sm:table-cell">
                  {track.albumId ? (
                    <Link href={`/album/${track.albumId}`} className="truncate hover:text-white hover:underline">
                      {track.albumTitle}
                    </Link>
                  ) : (
                    <span className="truncate">Single</span>
                  )}
                </td>
              )}
              {showPlays && (
                <td className="hidden py-2.5 text-right text-xs tabular-nums text-[#888] md:table-cell">
                  {formatCount(track.playCount)}
                </td>
              )}
              <td className="py-2.5">
                <button
                  type="button"
                  onClick={() => toggleLike(track)}
                  disabled={busy === track.id}
                  aria-label={liked[track.id] ? `Unlike ${track.title}` : `Like ${track.title}`}
                  aria-pressed={liked[track.id] ?? false}
                  className={liked[track.id] ? "text-[#1db954]" : "text-[#777] hover:text-white"}
                >
                  <HeartIcon filled={liked[track.id] ?? false} className="h-4 w-4" />
                </button>
              </td>
              <td className="py-2.5 text-right text-xs tabular-nums text-[#b3b3b3]">
                {formatDuration(track.duration)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
