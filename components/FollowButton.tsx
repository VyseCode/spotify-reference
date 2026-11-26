"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon } from "@/components/Icons";

export function FollowButton({
  artistId,
  initialFollowing,
  initialCount,
  isSelf = false,
}: {
  artistId: string;
  initialFollowing: boolean;
  initialCount: number;
  isSelf?: boolean;
}) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (isSelf) {
    return (
      <span className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs text-[#888]">
        This is your artist profile
      </span>
    );
  }

  async function toggle() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/follows/${artistId}`, {
        method: following ? "DELETE" : "POST",
      });
      const data = (await response.json()) as { error?: string; followersCount?: number };
      if (!response.ok) {
        setError(data.error ?? "Request failed");
        return;
      }
      setFollowing(!following);
      if (typeof data.followersCount === "number") setCount(data.followersCount);
      router.refresh();
    } catch {
      setError("Unable to reach the server");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={following}
        className={`flex items-center gap-1 rounded-full px-5 py-2 text-xs font-bold transition disabled:opacity-50 ${
          following
            ? "border border-[#3e3e3e] text-white hover:border-white"
            : "bg-[#1db954] text-black hover:bg-[#1ed760]"
        }`}
      >
        {following && <CheckIcon className="h-4 w-4" />}
        {following ? "Following" : "Follow"}
      </button>
      <Link href="/profile" className="text-xs text-[#b3b3b3] hover:text-white hover:underline">
        {count} followers
      </Link>
      {error && <span role="alert" className="text-xs text-[#ff8a8a]">{error}</span>}
    </div>
  );
}
