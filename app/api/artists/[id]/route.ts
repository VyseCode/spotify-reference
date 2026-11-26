import { fail, handleError, ok, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getArtist } from "@/lib/queries";
import { artistUpdateSchema } from "@/lib/schemas";
import { Artist } from "@/models/Artist";

type Context = RouteContext<"/api/artists/[id]">;

export async function GET(_request: Request, ctx: Context) {
  try {
    const { id } = await ctx.params;
    const viewer = await getSession();
    await connectDB();
    const artist = await getArtist(id, viewer?.userId ?? "");
    if (!artist) return fail("Artist not found", 404);
    return ok({ artist });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    await connectDB();
    const { id } = await ctx.params;
    const artist = await Artist.findById(id);
    if (!artist) return fail("Artist not found", 404);
    if (artist.owner.toString() !== viewer.userId) {
      return fail("You can only edit your own artist profile", 403);
    }

    const body = artistUpdateSchema.parse(await readJson(request));
    artist.set(body);
    await artist.save();
    return ok({ artist: await getArtist(id, viewer.userId) });
  } catch (error) {
    return handleError(error);
  }
}
