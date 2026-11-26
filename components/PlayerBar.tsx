"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  ShuffleIcon,
} from "@/components/Icons";
import { Cover } from "@/components/Cover";
import { formatDuration } from "@/lib/format";
import { usePlayer } from "@/components/PlayerProvider";

export function PlayerBar() {
  const player = usePlayer();
  const [showQueue, setShowQueue] = useState(false);
  const track = player.current;

  return (
    <>
      {showQueue && (
        <div className="fixed bottom-[88px] right-3 z-40 w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[#333] bg-[#282828] p-4 shadow-2xl md:bottom-20">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold">Queue</h2>
            <button
              type="button"
              onClick={() => setShowQueue(false)}
              className="rounded-full px-2 text-[#b3b3b3] hover:text-white"
              aria-label="Close queue"
            >
              ✕
            </button>
          </div>
          {player.queue.length === 0 ? (
            <p className="text-xs text-[#b3b3b3]">Nothing in the queue.</p>
          ) : (
            <ol className="max-h-64 space-y-1 overflow-y-auto">
              {player.queue.map((item, index) => (
                <li key={`${item.id}-${index}`}>
                  <button
                    type="button"
                    onClick={() => player.playQueue(player.queue, index)}
                    className={`flex w-full items-center gap-2 rounded p-1.5 text-left text-xs hover:bg-white/10 ${
                      index === player.currentIndex ? "text-[#1db954]" : "text-[#b3b3b3]"
                    }`}
                  >
                    <Cover seed={item.id} label={item.title.slice(0, 1)} className="h-8 w-8" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{item.title}</span>
                      <span className="block truncate">{item.artistName}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      <footer className="fixed inset-x-0 bottom-0 z-30 flex h-20 items-center gap-2 border-t border-[#282828] bg-[#121212] px-3 md:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 md:max-w-[30%]">
          {track ? (
            <>
              <Cover seed={track.id} label={track.title.slice(0, 1)} className="h-12 w-12" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{track.title}</p>
                <Link
                  href={`/artist/${track.artistId}`}
                  className="block truncate text-xs text-[#b3b3b3] hover:text-white hover:underline"
                >
                  {track.artistName}
                </Link>
              </div>
              <HeartIcon className="hidden h-4 w-4 text-[#b3b3b3] sm:block" />
            </>
          ) : (
            <p className="text-xs text-[#b3b3b3]">Select a track to start playing</p>
          )}
        </div>

        <div className="flex flex-[1.5] flex-col items-center gap-1">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={player.toggleShuffle}
              aria-label="Shuffle"
              aria-pressed={player.shuffle}
              className={player.shuffle ? "text-[#1db954]" : "text-[#b3b3b3] hover:text-white"}
            >
              <ShuffleIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={player.previous}
              aria-label="Previous track"
              className="text-[#b3b3b3] hover:text-white"
            >
              <PrevIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={player.toggle}
              aria-label={player.isPlaying ? "Pause" : "Play"}
              disabled={!track}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 disabled:opacity-40"
            >
              {player.isPlaying ? (
                <PauseIcon className="h-4 w-4" />
              ) : (
                <PlayIcon className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={player.next}
              aria-label="Next track"
              className="text-[#b3b3b3] hover:text-white"
            >
              <NextIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={player.cycleRepeat}
              aria-label={`Repeat: ${player.repeat}`}
              className={player.repeat !== "off" ? "text-[#1db954]" : "text-[#b3b3b3] hover:text-white"}
            >
              <RepeatIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="flex w-full max-w-xl items-center gap-2">
            <span className="w-8 text-right text-[10px] tabular-nums text-[#b3b3b3]">
              {formatDuration(player.progress)}
            </span>
            <input
              type="range"
              min={0}
              max={track?.duration ?? 1}
              value={Math.min(player.progress, track?.duration ?? 1)}
              onChange={(event) => player.setProgress(Number(event.target.value))}
              disabled={!track}
              aria-label="Playback position"
              className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-[#4d4d4d] accent-[#1db954] disabled:cursor-default"
            />
            <span className="w-8 text-[10px] tabular-nums text-[#b3b3b3]">
              {formatDuration(track?.duration ?? 0)}
            </span>
          </div>
        </div>

        <div className="hidden flex-1 items-center justify-end gap-2 md:flex">
          <button
            type="button"
            onClick={() => setShowQueue((value) => !value)}
            aria-expanded={showQueue}
            className="rounded-full border border-[#3e3e3e] px-3 py-1 text-xs text-[#b3b3b3] hover:border-white hover:text-white"
          >
            Queue {player.queue.length > 0 ? `(${player.queue.length})` : ""}
          </button>
          <label htmlFor="volume" className="sr-only">
            Volume
          </label>
          <input
            id="volume"
            type="range"
            min={0}
            max={100}
            value={player.volume}
            onChange={(event) => player.setVolume(Number(event.target.value))}
            className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-[#4d4d4d] accent-[#1db954]"
          />
        </div>
      </footer>
    </>
  );
}
