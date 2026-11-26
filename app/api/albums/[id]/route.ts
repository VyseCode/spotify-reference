import { fail, handleError, ok, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ownArtistId } from "@/lib/authz";
import { getAlbum } from "@/lib/queries";
import { albumUpdateSchema } from "@/lib/schemas";
import { Album } from "@/models/Album";

type Context = RouteContext<"/api/albums/[id]">;

export async function GET(_request: Request, ctx: Context) {
  try {
    await connectDB();
    const { id } = await ctx.params;
    const viewer = await getSession();
    const album = await getAlbum(id, viewer?.userId ?? "");
    if (!album) return fail("Album not found", 404);
    return ok({ album });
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
    const album = await Album.findById(id);
    if (!album) return fail("Album not found", 404);
    const owned = await ownArtistId(viewer.userId);
    if (!owned || album.artist.toString() !== owned) {
      return fail("You can only edit your own albums", 403);
    }

    const body = albumUpdateSchema.parse(await readJson(request));
    album.set(body);
    await album.save();
    return ok({ album: await getAlbum(id, viewer.userId) });
  } catch (error) {
    return handleError(error);
  }
}
