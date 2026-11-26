import Link from "next/link";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ownArtistId } from "@/lib/authz";
import {
  getArtist,
  getFollowedArtists,
  getHistory,
  getLikedTracks,
  getPlaylists,
} from "@/lib/queries";
import { Cover } from "@/components/Cover";
import { PlayButton } from "@/components/PlayButton";
import { PlaylistCard } from "@/components/PlaylistCard";
import { formatCount } from "@/lib/format";

export const metadata = { title: "Your profile" };

export default async function ProfilePage({
  searchParams,
}: PageProps<"/profile">) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const page = Math.max(1, Number(rawPage) || 1);
  const viewer = await getSession();
  await connectDB();

  const userId = viewer?.userId ?? "";
  const [following, playlists, liked, recent, artistId] = await Promise.all([
    getFollowedArtists(userId, page, 6),
    getPlaylists({ scope: "mine", limit: 6, viewerId: userId }),
    getLikedTracks(userId, 1, 1),
    getHistory(userId, 5),
    viewer ? ownArtistId(userId) : Promise.resolve(null),
  ]);
  const artist = artistId ? await getArtist(artistId, userId) : null;

  const stats = [
    { label: "Playlists", value: playlists.total },
    { label: "Following", value: following.total },
    { label: "Liked songs", value: liked.total },
    { label: "Recent plays", value: recent.length },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-gradient-to-b from-[#2a2a2a] to-[#181818] p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1db954]">Your profile</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {viewer?.email.split("@")[0] ?? "Listener"}
        </h1>
        <p className="mt-1 text-sm text-[#b3b3b3]">{viewer?.email}</p>
        <p className="mt-1 text-xs text-[#888]">
          {viewer?.role === "artist" ? "Artist account" : "Listener account"}
        </p>
        {artist && (
          <p className="mt-3 text-sm text-[#d0d0d0]">
            Artist profile:{" "}
            <Link href={`/artist/${artist.id}`} className="font-bold text-[#1db954] hover:underline">
              {artist.name}
            </Link>{" "}
            · {formatCount(artist.followersCount)} followers
          </p>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-[#181818] p-5">
            <p className="text-3xl font-extrabold">{stat.value}</p>
            <p className="mt-1 text-xs uppercase tracking-wide text-[#888]">{stat.label}</p>
          </div>
        ))}
      </section>

      {viewer?.role === "artist" && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#1db954]/10 p-5">
          <div>
            <h2 className="text-lg font-bold">Artist studio</h2>
            <p className="text-sm text-[#b3b3b3]">
              Manage your catalog, albums and tracks.
            </p>
          </div>
          <Link
            href="/studio"
            className="rounded-full bg-[#1db954] px-5 py-2 text-xs font-bold text-black hover:bg-[#1ed760]"
          >
            Open studio
          </Link>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">Artists you follow</h2>
          <Link href="/search" className="text-xs font-semibold text-[#b3b3b3] hover:text-white hover:underline">
            Find artists
          </Link>
        </div>
        {following.items.length === 0 ? (
          <p className="rounded-lg bg-white/5 p-6 text-sm text-[#b3b3b3]">
            You aren&apos;t following anyone yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {following.items.map((artist) => (
              <Link
                key={artist.id}
                href={`/artist/${artist.id}`}
                className="rounded-xl bg-[#181818] p-4 text-center transition hover:bg-[#282828]"
              >
                <Cover seed={artist.id} label={artist.name} className="mx-auto mb-3 aspect-square w-full" rounded="rounded-full" />
                <p className="truncate font-bold">{artist.name}</p>
                <p className="mt-1 text-xs text-[#888]">{artist.tracksCount} tracks</p>
              </Link>
            ))}
          </div>
        )}
        <nav aria-label="Following pagination" className="mt-3 flex items-center justify-center gap-4">
          {page > 1 ? (
            <Link href={`/profile?page=${page - 1}`} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
              Previous
            </Link>
          ) : (
            <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Previous</span>
          )}
          <span className="text-xs text-[#888]">Page {page}</span>
          {following.hasMore ? (
            <Link href={`/profile?page=${page + 1}`} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
              Next
            </Link>
          ) : (
            <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Next</span>
          )}
        </nav>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">Your playlists</h2>
          <Link href="/playlists?scope=mine" className="text-xs font-semibold text-[#b3b3b3] hover:text-white hover:underline">
            See all
          </Link>
        </div>
        {playlists.items.length === 0 ? (
          <p className="rounded-lg bg-white/5 p-6 text-sm text-[#b3b3b3]">No playlists yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {playlists.items.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Recently played</h2>
        {recent.length === 0 ? (
          <p className="rounded-lg bg-white/5 p-6 text-sm text-[#b3b3b3]">Nothing played yet.</p>
        ) : (
          <ul className="divide-y divide-[#282828] rounded-xl bg-[#181818] px-4">
            {recent.map((track) => (
              <li key={track.id} className="flex items-center gap-3 py-2.5">
                <PlayButton
                  track={track}
                  queue={recent}
                  label={`Play ${track.title}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1db954] text-black"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{track.title}</p>
                  <p className="truncate text-xs text-[#888]">{track.artistName}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
