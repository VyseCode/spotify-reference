"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { TrackDTO } from "@/lib/types";

type RepeatMode = "off" | "all" | "one";

type PlayerState = {
  queue: TrackDTO[];
  currentIndex: number;
  isPlaying: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;
  progress: number;
};

type PlayerContextValue = PlayerState & {
  current: TrackDTO | null;
  playTrack: (track: TrackDTO, queue?: TrackDTO[]) => void;
  playQueue: (tracks: TrackDTO[], index?: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (value: number) => void;
  setProgress: (value: number) => void;
};

const STORAGE_KEY = "spotify-ref-player";

const initialState: PlayerState = {
  queue: [],
  currentIndex: 0,
  isPlaying: false,
  shuffle: false,
  repeat: "off",
  volume: 70,
  progress: 0,
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

function ignoringStorageErrors(action: () => void) {
  try {
    action();
  } catch {
    return;
  }
}

function advance(state: PlayerState): PlayerState {
  if (state.queue.length === 0) return state;
  if (state.repeat === "one") return { ...state, progress: 0 };
  const atEnd = state.currentIndex === state.queue.length - 1;
  if (atEnd && state.repeat === "off") {
    return { ...state, isPlaying: false, progress: 0 };
  }
  const index = state.shuffle
    ? Math.floor(Math.random() * state.queue.length)
    : (state.currentIndex + 1) % state.queue.length;
  return { ...state, currentIndex: index, progress: 0, isPlaying: true };
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayerState>(initialState);

  useEffect(() => {
    ignoringStorageErrors(() => {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<PlayerState>;
      setState({
        ...initialState,
        queue: Array.isArray(saved.queue) ? saved.queue : [],
        currentIndex: typeof saved.currentIndex === "number" ? saved.currentIndex : 0,
        shuffle: Boolean(saved.shuffle),
        repeat: saved.repeat === "all" || saved.repeat === "one" ? saved.repeat : "off",
        volume: typeof saved.volume === "number" ? saved.volume : 70,
      });
    });
  }, []);

  useEffect(() => {
    ignoringStorageErrors(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    });
  }, [state]);

  const recordPlay = useCallback((trackId: string) => {
    void fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId }),
    }).catch(() => undefined);
  }, []);

  const currentId = state.queue[state.currentIndex]?.id ?? "";
  useEffect(() => {
    if (currentId) recordPlay(currentId);
  }, [currentId, recordPlay]);

  const next = useCallback(() => setState(advance), []);

  const previous = useCallback(() => {
    setState((current) => {
      if (current.queue.length === 0) return current;
      if (current.progress > 3) return { ...current, progress: 0 };
      const index =
        (current.currentIndex - 1 + current.queue.length) % current.queue.length;
      return { ...current, currentIndex: index, progress: 0 };
    });
  }, []);

  useEffect(() => {
    if (!state.isPlaying) return;
    const timer = window.setInterval(() => {
      setState((current) => {
        if (!current.isPlaying || current.queue.length === 0) return current;
        if (current.progress + 1 >= (current.queue[current.currentIndex]?.duration ?? 0)) {
          return advance(current);
        }
        return { ...current, progress: current.progress + 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.isPlaying]);

  const playQueue = useCallback((tracks: TrackDTO[], index = 0) => {
    if (tracks.length === 0) return;
    const safeIndex = Math.min(Math.max(index, 0), tracks.length - 1);
    setState((current) => ({
      ...current,
      queue: tracks,
      currentIndex: safeIndex,
      isPlaying: true,
      progress: 0,
    }));
  }, []);

  const playTrack = useCallback(
    (track: TrackDTO, queue?: TrackDTO[]) => {
      if (queue && queue.length > 0) {
        const index = Math.max(0, queue.findIndex((item) => item.id === track.id));
        playQueue(queue, index);
        return;
      }
      setState((current) => {
        const existing = current.queue.findIndex((item) => item.id === track.id);
        if (existing >= 0) {
          return { ...current, currentIndex: existing, isPlaying: true, progress: 0 };
        }
        return { ...current, queue: [track], currentIndex: 0, isPlaying: true, progress: 0 };
      });
    },
    [playQueue],
  );

  const value = useMemo<PlayerContextValue>(
    () => ({
      ...state,
      current: state.queue[state.currentIndex] ?? null,
      playTrack,
      playQueue,
      toggle: () =>
        setState((current) =>
          current.queue.length ? { ...current, isPlaying: !current.isPlaying } : current,
        ),
      next,
      previous,
      toggleShuffle: () => setState((current) => ({ ...current, shuffle: !current.shuffle })),
      cycleRepeat: () =>
        setState((current) => ({
          ...current,
          repeat: current.repeat === "off" ? "all" : current.repeat === "all" ? "one" : "off",
        })),
      setVolume: (volume) =>
        setState((current) => ({ ...current, volume: Math.min(100, Math.max(0, volume)) })),
      setProgress: (progress) => setState((current) => ({ ...current, progress })),
    }),
    [state, playTrack, playQueue, next, previous],
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used inside PlayerProvider");
  return context;
}
