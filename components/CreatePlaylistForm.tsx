"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PlusIcon } from "@/components/Icons";

export function CreatePlaylistForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, isPublic }),
      });
      const data = (await response.json()) as {
        playlist?: { id: string };
        error?: string;
      };
      if (!response.ok || !data.playlist) {
        setError(data.error ?? "Could not create playlist");
        return;
      }
      setName("");
      router.push(`/playlist/${data.playlist.id}`);
      router.refresh();
    } catch {
      setError("Unable to reach the server");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl bg-[#181818] p-4">
      <h2 className="text-sm font-bold">Create a playlist</h2>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 text-xs text-[#b3b3b3]">
          Name
          <input
            aria-label="New playlist name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={100}
            placeholder="My new playlist"
            className="mt-1 w-full rounded-md border border-[#3e3e3e] bg-[#282828] px-3 py-2 text-sm text-white outline-none placeholder:text-[#777] focus:border-[#1db954]"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-[#b3b3b3]">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(event) => setIsPublic(event.target.checked)}
            className="h-4 w-4 accent-[#1db954]"
          />
          Public
        </label>
        <button
          type="submit"
          disabled={busy}
          className="flex items-center gap-1 rounded-full bg-[#1db954] px-4 py-2 text-xs font-bold text-black hover:bg-[#1ed760] disabled:opacity-50"
        >
          <PlusIcon className="h-4 w-4" /> Create
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-[#ff8a8a]">
          {error}
        </p>
      )}
    </form>
  );
}
