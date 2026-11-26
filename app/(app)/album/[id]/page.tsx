import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getAlbum } from "@/lib/queries";
import { Album } from "@/models/Album";
import { Cover } from "@/components/Cover";
import { PlayAllButton } from "@/components/PlayButton";
import { TrackList } from "@/components/TrackList";
import { PageSkeleton } from "@/components/PageSkeleton";

export async function generateMetadata({ params }: PageProps<"/album/[id]">) {
  const { id } = await params;
  await connectDB();
  const album = await getAlbum(id);
  if (!album) notFound();
  return { title: album.title };
}

async function AlbumTracks({ id, viewerId }: { id: string; viewerId: string }) {
  const album = await getAlbum(id, viewerId);
  if (!album) notFound();
  return (
    <>
      <div className="flex items-center gap-3">
        <PlayAllButton tracks={album.tracks} />
        <span className="text-xs text-[#888]">Click a row to play · double-click to queue</span>
      </div>
      <section className="rounded-xl bg-[#181818] p-3 sm:p-5">
        <TrackList tracks={album.tracks} numbered />
      </section>
    </>
  );
}

export default async function AlbumPage({ params }: PageProps<"/album/[id]">) {
  const { id } = await params;
  const viewer = await getSession();
  await connectDB();
  if (!(await Album.exists({ _id: id }))) notFound();
  const album = await getAlbum(id, viewer?.userId ?? "");
  if (!album) notFound();

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-5 rounded-xl bg-gradient-to-b from-[#333] to-[#181818] p-5 sm:flex-row sm:items-end">
        <Cover seed={album.id} label={album.title} className="h-44 w-44" rounded="rounded-xl" />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-white">Album</p>
          <h1 className="mt-1 break-words text-3xl font-extrabold tracking-tight sm:text-5xl">
            {album.title}
          </h1>
          <p className="mt-2 text-sm text-[#d0d0d0]">
            By{" "}
            <Link href={`/artist/${album.artistId}`} className="font-semibold hover:underline">
              {album.artistName}
            </Link>{" "}
            · {album.releaseYear} · {album.tracksCount} tracks
          </p>
        </div>
      </section>

      <Suspense fallback={<PageSkeleton label="Loading tracks" />}>
        <AlbumTracks id={album.id} viewerId={viewer?.userId ?? ""} />
      </Suspense>
    </div>
  );
}
