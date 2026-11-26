"use client";

import { PlayIcon } from "@/components/Icons";
import { usePlayer } from "@/components/PlayerProvider";
import type { TrackDTO } from "@/lib/types";

export function PlayButton({
  track,
  queue,
  label = "Play",
  className = "flex h-10 w-10 items-center justify-center rounded-full bg-[#1db954] text-black transition hover:scale-105 hover:bg-[#1ed760]",
}: {
  track?: TrackDTO;
  queue?: TrackDTO[];
  label?: string;
  className?: string;
}) {
  const player = usePlayer();
  const disabled = !track && (!queue || queue.length === 0);

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      onClick={() => {
        if (track) player.playTrack(track, queue);
        else if (queue && queue.length > 0) player.playQueue(queue, 0);
      }}
      className={className}
    >
      <PlayIcon className="h-5 w-5" />
    </button>
  );
}

export function PlayAllButton({
  tracks,
  className = "flex items-center gap-2 rounded-full bg-[#1db954] px-5 py-2.5 text-sm font-bold text-black transition hover:bg-[#1ed760] disabled:opacity-50",
}: {
  tracks: TrackDTO[];
  className?: string;
}) {
  const player = usePlayer();
  return (
    <button
      type="button"
      disabled={tracks.length === 0}
      onClick={() => player.playQueue(tracks, 0)}
      className={className}
    >
      <PlayIcon className="h-4 w-4" />
      Play
    </button>
  );
}
