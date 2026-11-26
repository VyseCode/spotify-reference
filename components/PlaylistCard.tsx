import Link from "next/link";
import { Cover } from "@/components/Cover";
import type { PlaylistDTO } from "@/lib/types";

export function PlaylistCard({ playlist }: { playlist: PlaylistDTO }) {
  return (
    <Link
      href={`/playlist/${playlist.id}`}
      className="rounded-xl bg-[#181818] p-4 transition hover:bg-[#282828]"
    >
      <Cover seed={playlist.id} label={playlist.name} className="mb-3 aspect-square w-full" rounded="rounded-lg" />
      <p className="truncate font-bold">{playlist.name}</p>
      <p className="mt-1 line-clamp-2 text-xs text-[#b3b3b3]">
        {playlist.description || `By ${playlist.ownerName}`}
      </p>
      <p className="mt-1 text-xs text-[#888]">
        {playlist.trackCount} songs{playlist.isPublic ? "" : " · Private"}
      </p>
    </Link>
  );
}
