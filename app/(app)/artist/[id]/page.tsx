import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getAlbums, getArtist, getTracks } from "@/lib/queries";
import { Cover } from "@/components/Cover";
import { PlayAllButton } from "@/components/PlayButton";
import { TrackList } from "@/components/TrackList";
import { FollowButton } from "@/components/FollowButton";
import { PageSkeleton } from "@/components/PageSkeleton";
import { formatCount } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/artist/[id]">) {
  const { id } = await params;
  await connectDB();
  const artist = await getArtist(id);
  if (!artist) notFound();
  return { title: artist.name };
}

async function ArtistCatalog({ id, viewerId }: { id: string; viewerId: string }) {
  const [albums, tracks] = await Promise.all([
    getAlbums({ artist: id, limit: 50 }),
    getTracks({ artist: id, limit: 50, viewerId }),
  ]);

  return (
    <>
      <section className="flex flex-wrap items-center gap-3">
        <PlayAllButton tracks={tracks.items} />
        <span className="text-xs text-[#888]">
          {tracks.items.length} tracks available
        </span>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Popular tracks</h2>
        <div className="rounded-xl bg-[#181818] p-3 sm:p-5">
          <TrackList tracks={tracks.items.slice(0, 10)} numbered showPlays />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Albums</h2>
        {albums.items.length === 0 ? (
          <p className="rounded-lg bg-white/5 p-6 text-sm text-[#b3b3b3]">No albums yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {albums.items.map((album) => (
              <Link
                key={album.id}
                href={`/album/${album.id}`}
                className="rounded-xl bg-[#181818] p-4 transition hover:bg-[#282828]"
              >
                <Cover seed={album.id} label={album.title} className="mb-3 aspect-square w-full" rounded="rounded-lg" />
                <p className="truncate font-bold">{album.title}</p>
                <p className="mt-1 text-xs text-[#b3b3b3]">{album.releaseYear}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default async function ArtistPage({ params }: PageProps<"/artist/[id]">) {
  const { id } = await params;
  const viewer = await getSession();
  await connectDB();
  const artist = await getArtist(id, viewer?.userId ?? "");
  if (!artist) notFound();

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 rounded-xl bg-gradient-to-b from-[#2a2a2a] to-[#181818] p-5 sm:flex-row sm:items-end">
        <Cover seed={artist.id} label={artist.name} className="h-40 w-40" rounded="rounded-xl" />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-white">Artist</p>
          <h1 className="mt-1 break-words text-3xl font-extrabold tracking-tight sm:text-5xl">
            {artist.name}
          </h1>
          <p className="mt-2 text-sm text-[#d0d0d0]">{artist.bio || "No bio available."}</p>
          <p className="mt-2 text-xs text-[#b3b3b3]">
            {formatCount(artist.followersCount)} followers · {artist.albumsCount} albums · {artist.tracksCount} tracks
          </p>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <FollowButton
          artistId={artist.id}
          initialFollowing={artist.isFollowing}
          initialCount={artist.followersCount}
          isSelf={artist.ownerId === viewer?.userId}
        />
        <span className="text-xs text-[#888]">{artist.genres.join(" · ") || "Artist"}</span>
      </section>

      <Suspense fallback={<PageSkeleton label="Loading catalog" />}>
        <ArtistCatalog id={artist.id} viewerId={viewer?.userId ?? ""} />
      </Suspense>
    </div>
  );
}
