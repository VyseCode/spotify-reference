import { fail, handleError, ok, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylist } from "@/lib/queries";
import { playlistUpdateSchema } from "@/lib/schemas";
import { Playlist } from "@/models/Playlist";

type Context = RouteContext<"/api/playlists/[id]">;

export async function GET(_request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    const { id } = await ctx.params;
    await connectDB();
    const playlist = await getPlaylist(id, viewer?.userId ?? "");
    if (!playlist) return fail("Playlist not found", 404);
    return ok({ playlist });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { id } = await ctx.params;
    await connectDB();
    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== viewer.userId) {
      return fail("You can only edit your own playlists", 403);
    }

    const body = playlistUpdateSchema.parse(await readJson(request));
    if (body.name !== undefined) playlist.name = body.name;
    if (body.description !== undefined) playlist.description = body.description;
    if (body.isPublic !== undefined) playlist.isPublic = body.isPublic;
    await playlist.save();
    return ok({ playlist: await getPlaylist(id, viewer.userId) });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { id } = await ctx.params;
    await connectDB();
    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== viewer.userId) {
      return fail("You can only delete your own playlists", 403);
    }
    await playlist.deleteOne();
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
