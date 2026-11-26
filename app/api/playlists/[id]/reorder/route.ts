import { fail, handleError, ok, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylist } from "@/lib/queries";
import { reorderSchema } from "@/lib/schemas";
import { Playlist } from "@/models/Playlist";

type Context = RouteContext<"/api/playlists/[id]/reorder">;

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

    const { from, to } = reorderSchema.parse(await readJson(request));
    if (from >= playlist.tracks.length || to >= playlist.tracks.length) {
      return fail("Reorder position is out of range", 400);
    }
    const [track] = playlist.tracks.splice(from, 1);
    playlist.tracks.splice(to, 0, track);
    await playlist.save();
    return ok({ playlist: await getPlaylist(id, viewer.userId) });
  } catch (error) {
    return handleError(error);
  }
}
