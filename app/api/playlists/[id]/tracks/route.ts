import { Types } from "mongoose";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylist } from "@/lib/queries";
import { addTrackSchema } from "@/lib/schemas";
import { Playlist } from "@/models/Playlist";
import { Track } from "@/models/Track";

type Context = RouteContext<"/api/playlists/[id]/tracks">;

export async function POST(request: Request, ctx: Context) {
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

    const body = addTrackSchema.parse(await readJson(request));
    if (!(await Track.exists({ _id: body.trackId }))) {
      return fail("Track not found", 404);
    }
    if (playlist.tracks.some((track) => track.toString() === body.trackId)) {
      return fail("That track is already in this playlist", 409);
    }
    const position = body.position ?? playlist.tracks.length;
    if (position > playlist.tracks.length) {
      return fail("Position is out of range", 400);
    }
    playlist.tracks.splice(position, 0, new Types.ObjectId(body.trackId));
    await playlist.save();
    return ok({ playlist: await getPlaylist(id, viewer.userId) }, 201);
  } catch (error) {
    return handleError(error);
  }
}
