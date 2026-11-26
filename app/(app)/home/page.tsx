import Link from "next/link";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  getFeaturedPlaylists,
  getHistory,
  getPlaylists,
  getTracks,
} from "@/lib/queries";
import { Cover } from "@/components/Cover";
import { PlayButton } from "@/components/PlayButton";
import { TrackList } from "@/components/TrackList";

export const metadata = { title: "Home" };

export default async function HomeDashboardPage() {
  const session = await getSession();
  const userId = session?.userId ?? "";
  await connectDB();

  const [history, featured, mine, top] = await Promise.all([
    getHistory(userId, 8),
    getFeaturedPlaylists(8, userId),
    getPlaylists({ scope: "mine", limit: 6, viewerId: userId }),
    getTracks({ sort: "popular", limit: 5, viewerId: userId }),
  ]);

  return (
    <div className="space-y-9">
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-[#b3b3b3]">
          Jump back in, or discover something new.
        </p>

        {history.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {history.map((track) => (
              <div
                key={track.id}
                className="group flex items-center gap-3 overflow-hidden rounded-md bg-white/10 pr-2 transition hover:bg-white/20"
              >
                <Cover seed={track.id} label={track.title.slice(0, 1)} className="h-16 w-16" rounded="rounded-none" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{track.title}</p>
                  <p className="truncate text-xs text-[#b3b3b3]">{track.artistName}</p>
                </div>
                <PlayButton
                  track={track}
                  queue={history}
                  label={`Play ${track.title}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1db954] text-black opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-bold tracking-tight">Featured playlists</h2>
          <Link href="/playlists" className="text-xs font-semibold text-[#b3b3b3] hover:text-white hover:underline">
            Browse all
          </Link>
        </div>
        {featured.length === 0 ? (
          <p className="rounded-lg bg-white/5 p-6 text-sm text-[#b3b3b3]">
            No featured playlists yet. Make one public to see it here.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((playlist) => (
              <Link
                key={playlist.id}
                href={`/playlist/${playlist.id}`}
                className="rounded-xl bg-[#181818] p-4 transition hover:bg-[#282828]"
              >
                <Cover seed={playlist.id} label={playlist.name} className="mb-3 aspect-square w-full" rounded="rounded-lg" />
                <p className="truncate font-bold">{playlist.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-[#b3b3b3]">
                  {playlist.description || `By ${playlist.ownerName}`}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold tracking-tight">Popular right now</h2>
        <div className="rounded-xl bg-[#181818] p-3 sm:p-5">
          <TrackList tracks={top.items} numbered showPlays />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold tracking-tight">Your playlists</h2>
        {mine.items.length === 0 ? (
          <div className="rounded-xl bg-[#181818] p-6 text-sm text-[#b3b3b3]">
            You have no playlists yet.{" "}
            <Link href="/playlists?scope=mine" className="font-semibold text-[#1db954] hover:underline">
              Create one
            </Link>
            .
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {mine.items.map((playlist) => (
              <Link
                key={playlist.id}
                href={`/playlist/${playlist.id}`}
                className="rounded-xl bg-[#181818] p-4 transition hover:bg-[#282828]"
              >
                <Cover seed={playlist.id} label={playlist.name} className="mb-3 aspect-square w-full" rounded="rounded-lg" />
                <p className="truncate font-bold">{playlist.name}</p>
                <p className="mt-1 text-xs text-[#b3b3b3]">
                  {playlist.trackCount} songs {playlist.isPublic ? "" : "· Private"}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
