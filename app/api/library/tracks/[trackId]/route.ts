import { fail, handleError, ok } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { LikedTrack } from "@/models/LikedTrack";
import { Track } from "@/models/Track";

type Context = RouteContext<"/api/library/tracks/[trackId]">;

export async function POST(_request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { trackId } = await ctx.params;
    await connectDB();
    if (!(await Track.exists({ _id: trackId }))) return fail("Track not found", 404);
    if (await LikedTrack.exists({ user: viewer.userId, track: trackId })) {
      return fail("Track is already in your library", 409);
    }
    await LikedTrack.create({ user: viewer.userId, track: trackId });
    return ok({ liked: true }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { trackId } = await ctx.params;
    await connectDB();
    const deleted = await LikedTrack.findOneAndDelete({ user: viewer.userId, track: trackId });
    if (!deleted) return fail("Track is not in your library", 404);
    return ok({ liked: false });
  } catch (error) {
    return handleError(error);
  }
}
