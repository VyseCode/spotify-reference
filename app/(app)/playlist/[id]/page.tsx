import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylist, getTracks } from "@/lib/queries";
import { PageSkeleton } from "@/components/PageSkeleton";
import { PlaylistDetailClient } from "@/components/PlaylistDetailClient";
import type { PlaylistDTO } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/playlist/[id]">) {
  const { id } = await params;
  const viewer = await getSession();
  await connectDB();
  const playlist = await getPlaylist(id, viewer?.userId ?? "");
  if (!playlist) notFound();
  return { title: playlist.name };
}

async function PlaylistDetail({
  playlist,
  viewerId,
  isOwner,
}: {
  playlist: PlaylistDTO;
  viewerId: string;
  isOwner: boolean;
}) {
  const tracks = await getTracks({ limit: 50, viewerId });
  return (
    <PlaylistDetailClient
      playlist={playlist}
      availableTracks={tracks.items}
      isOwner={isOwner}
    />
  );
}

export default async function PlaylistPage({ params }: PageProps<"/playlist/[id]">) {
  const { id } = await params;
  const viewer = await getSession();
  await connectDB();
  const playlist = await getPlaylist(id, viewer?.userId ?? "");
  if (!playlist) notFound();

  return (
    <Suspense fallback={<PageSkeleton label="Loading playlist" />}>
      <PlaylistDetail
        playlist={playlist}
        viewerId={viewer?.userId ?? ""}
        isOwner={playlist.ownerId === viewer?.userId}
      />
    </Suspense>
  );
}
