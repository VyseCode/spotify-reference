import { z } from "zod";
import { fail, handleError, ok, queryNumber, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getHistory } from "@/lib/queries";
import { RecentlyPlayed } from "@/models/RecentlyPlayed";
import { Track } from "@/models/Track";

const schema = z.object({ trackId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid track id") });

export async function GET(request: Request) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { searchParams } = new URL(request.url);
    await connectDB();
    return ok({
      tracks: await getHistory(
        viewer.userId,
        queryNumber(searchParams.get("limit"), 20),
      ),
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { trackId } = schema.parse(await readJson(request));
    await connectDB();
    const track = await Track.findById(trackId).select("playCount");
    if (!track) return fail("Track not found", 404);

    await RecentlyPlayed.updateOne(
      { user: viewer.userId, track: trackId },
      { $set: { playedAt: new Date() } },
      { upsert: true },
    );
    await Track.updateOne({ _id: trackId }, { $inc: { playCount: 1 } });
    const updated = await Track.findById(trackId).select("playCount").lean();
    return ok({ ok: true, playCount: updated?.playCount ?? 0 }, 201);
  } catch (error) {
    return handleError(error);
  }
}
