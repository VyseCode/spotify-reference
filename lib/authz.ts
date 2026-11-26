import { Types } from "mongoose";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Artist } from "@/models/Artist";
import type { Session } from "@/lib/auth";

export async function requireUser(): Promise<Session | null> {
  const session = await getSession();
  if (!session || !Types.ObjectId.isValid(session.userId)) return null;
  await connectDB();
  return session;
}

export async function requireArtist(): Promise<Session | null> {
  const session = await requireUser();
  if (!session || session.role !== "artist") return null;
  return session;
}

export async function ownArtistId(userId: string): Promise<string | null> {
  const artist = await Artist.findOne({ owner: userId }).select("_id").lean();
  return artist ? artist._id.toString() : null;
}
