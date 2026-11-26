import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylist, getTracks } from "@/lib/queries";
import { PlaylistDetailClient } from "@/components/PlaylistDetailClient";

export async function generateMetadata({ params }: PageProps<"/playlist/[id]">) {
  const { id } = await params;
  const viewer = await getSession();
  await connectDB();
  const playlist = await getPlaylist(id, viewer?.userId ?? "");
  if (!playlist) notFound();
  return { title: playlist.name };
}

export default async function PlaylistPage({ params }: PageProps<"/playlist/[id]">) {
  const { id } = await params;
  const viewer = await getSession();
  await connectDB();
  const playlist = await getPlaylist(id, viewer?.userId ?? "");
  if (!playlist) notFound();

  const tracks = await getTracks({ limit: 50, viewerId: viewer?.userId ?? "" });

  return (
    <PlaylistDetailClient
      playlist={playlist}
      availableTracks={tracks.items}
      isOwner={playlist.ownerId === viewer?.userId}
    />
  );
}
