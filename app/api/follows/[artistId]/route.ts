import { fail, handleError, ok } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Artist } from "@/models/Artist";
import { Follow } from "@/models/Follow";

type Context = RouteContext<"/api/follows/[artistId]">;

export async function POST(_request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { artistId } = await ctx.params;
    await connectDB();

    const artist = await Artist.findById(artistId).select("owner followersCount");
    if (!artist) return fail("Artist not found", 404);
    if (artist.owner.toString() === viewer.userId) {
      return fail("You can't follow yourself", 400);
    }
    if (await Follow.exists({ follower: viewer.userId, artist: artistId })) {
      return fail("You already follow this artist", 409);
    }

    await Follow.create({ follower: viewer.userId, artist: artistId });
    await Artist.updateOne({ _id: artistId }, { $inc: { followersCount: 1 } });
    const updated = await Artist.findById(artistId).select("followersCount").lean();
    return ok({ following: true, followersCount: updated?.followersCount ?? 0 }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { artistId } = await ctx.params;
    await connectDB();

    const follow = await Follow.findOneAndDelete({ follower: viewer.userId, artist: artistId });
    if (!follow) return fail("You don't follow this artist", 404);
    await Artist.updateOne(
      { _id: artistId, followersCount: { $gt: 0 } },
      { $inc: { followersCount: -1 } },
    );
    const updated = await Artist.findById(artistId).select("followersCount").lean();
    return ok({ following: false, followersCount: updated?.followersCount ?? 0 });
  } catch (error) {
    return handleError(error);
  }
}
