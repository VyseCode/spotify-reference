import { fail, handleError, ok, queryNumber, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ownArtistId } from "@/lib/authz";
import { getTrack, getTracks } from "@/lib/queries";
import { trackCreateSchema } from "@/lib/schemas";
import { Album } from "@/models/Album";
import { Track } from "@/models/Track";

export async function GET(request: Request) {
  try {
    await connectDB();
    const viewer = await getSession();
    const { searchParams } = new URL(request.url);
    const sort = searchParams.get("sort");
    const result = await getTracks({
      q: searchParams.get("q") ?? "",
      album: searchParams.get("album") ?? "",
      artist: searchParams.get("artist") ?? "",
      page: queryNumber(searchParams.get("page"), 1),
      limit: queryNumber(searchParams.get("limit"), 12),
      sort: sort === "title" || sort === "newest" ? sort : "popular",
      viewerId: viewer?.userId ?? "",
    });
    return ok(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    await connectDB();
    if (viewer.role !== "artist") {
      return fail("Only artist accounts can add tracks", 403);
    }

    const body = trackCreateSchema.parse(await readJson(request));
    const owned = await ownArtistId(viewer.userId);
    if (!owned || body.artistId !== owned) {
      return fail("You can only add tracks to your own artist profile", 403);
    }

    if (body.albumId) {
      const album = await Album.findById(body.albumId);
      if (!album) return fail("Album not found", 404);
      if (album.artist.toString() !== owned) {
        return fail("That album does not belong to your artist profile", 403);
      }
    }

    const track = await Track.create({
      artist: body.artistId,
      album: body.albumId || null,
      title: body.title,
      duration: body.duration,
      trackNumber: body.trackNumber,
      audioUrl: body.audioUrl,
      coverUrl: body.coverUrl ?? "",
    });
    if (body.albumId) {
      await Album.updateOne({ _id: body.albumId }, { $inc: { tracksCount: 1 } });
    }
    return ok({ track: await getTrack(track._id.toString(), viewer.userId) }, 201);
  } catch (error) {
    return handleError(error);
  }
}
