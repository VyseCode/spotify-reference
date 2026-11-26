import { Types } from "mongoose";
import { fail, handleError, ok, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ownArtistId } from "@/lib/authz";
import { getTrack } from "@/lib/queries";
import { trackUpdateSchema } from "@/lib/schemas";
import { Album } from "@/models/Album";
import { Track } from "@/models/Track";

type Context = RouteContext<"/api/tracks/[id]">;

export async function GET(_request: Request, ctx: Context) {
  try {
    await connectDB();
    const { id } = await ctx.params;
    const viewer = await getSession();
    const track = await getTrack(id, viewer?.userId ?? "");
    if (!track) return fail("Track not found", 404);
    return ok({ track });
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
    const track = await Track.findById(id);
    if (!track) return fail("Track not found", 404);
    const owned = await ownArtistId(viewer.userId);
    if (!owned || track.artist.toString() !== owned) {
      return fail("You can only edit your own tracks", 403);
    }

    const body = trackUpdateSchema.parse(await readJson(request));
    if (body.albumId !== undefined) {
      const albumId = body.albumId || "";
      if (albumId) {
        const album = await Album.findById(albumId);
        if (!album) return fail("Album not found", 404);
        if (album.artist.toString() !== owned) {
          return fail("That album does not belong to your artist profile", 403);
        }
      }
      const oldAlbum = track.album ? track.album.toString() : "";
      if (oldAlbum !== albumId) {
        if (oldAlbum) {
          await Album.updateOne({ _id: oldAlbum }, { $inc: { tracksCount: -1 } });
        }
        if (albumId) {
          await Album.updateOne({ _id: albumId }, { $inc: { tracksCount: 1 } });
        }
      }
      track.album = albumId ? new Types.ObjectId(albumId) : null;
    }
    if (body.title !== undefined) track.title = body.title;
    if (body.duration !== undefined) track.duration = body.duration;
    if (body.trackNumber !== undefined) track.trackNumber = body.trackNumber;
    if (body.audioUrl !== undefined) track.audioUrl = body.audioUrl;
    if (body.coverUrl !== undefined) track.coverUrl = body.coverUrl;
    await track.save();

    return ok({ track: await getTrack(id, viewer.userId) });
  } catch (error) {
    return handleError(error);
  }
}
