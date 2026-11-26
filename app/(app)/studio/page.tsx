import Link from "next/link";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ownArtistId } from "@/lib/authz";
import { getAlbums, getArtist, getTracks } from "@/lib/queries";
import { StudioClient } from "@/components/StudioClient";

export const metadata = { title: "Artist studio" };

export default async function StudioPage() {
  const session = await getSession();
  await connectDB();
  const artistId = session ? await ownArtistId(session.userId) : null;

  if (session?.role !== "artist") {
    return (
      <section className="max-w-xl rounded-xl bg-[#181818] p-6">
        <h1 className="text-2xl font-bold">Artist studio</h1>
        <p className="mt-2 text-sm text-[#b3b3b3]">
          The studio is available to artist accounts. Register as an artist to
          publish your own catalog.
        </p>
        <Link
          href="/profile"
          className="mt-4 inline-block rounded-full bg-[#1db954] px-5 py-2 text-sm font-bold text-black hover:bg-[#1ed760]"
        >
          View your profile
        </Link>
      </section>
    );
  }

  const artist = artistId ? await getArtist(artistId, session.userId) : null;
  const [albums, tracks] = artistId
    ? await Promise.all([
        getAlbums({ artist: artistId, limit: 50 }),
        getTracks({ artist: artistId, limit: 50, viewerId: session.userId }),
      ])
    : [{ items: [] }, { items: [] }];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Artist studio</h1>
        <p className="mt-1 text-sm text-[#b3b3b3]">
          Manage your artist profile, albums and tracks.
        </p>
      </div>
      <StudioClient artist={artist} albums={albums.items} tracks={tracks.items} />
    </div>
  );
}
