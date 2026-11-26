import { fail, handleError, ok } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylist } from "@/lib/queries";
import { Playlist } from "@/models/Playlist";

type Context = RouteContext<"/api/playlists/[id]/tracks/[trackId]">;

export async function DELETE(_request: Request, ctx: Context) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { id, trackId } = await ctx.params;
    await connectDB();
    const playlist = await Playlist.findById(id);
    if (!playlist) return fail("Playlist not found", 404);
    if (playlist.owner.toString() !== viewer.userId) {
      return fail("You can only edit your own playlists", 403);
    }

    const index = playlist.tracks.findIndex((track) => track.toString() === trackId);
    if (index < 0) return fail("Track is not in this playlist", 404);
    playlist.tracks.splice(index, 1);
    await playlist.save();
    return ok({ playlist: await getPlaylist(id, viewer.userId) });
  } catch (error) {
    return handleError(error);
  }
}
