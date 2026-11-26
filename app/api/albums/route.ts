import { fail, handleError, ok, queryNumber, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ownArtistId } from "@/lib/authz";
import { getAlbum, getAlbums } from "@/lib/queries";
import { albumCreateSchema } from "@/lib/schemas";
import { Album } from "@/models/Album";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const sort = searchParams.get("sort");
    const result = await getAlbums({
      q: searchParams.get("q") ?? "",
      artist: searchParams.get("artist") ?? "",
      page: queryNumber(searchParams.get("page"), 1),
      limit: queryNumber(searchParams.get("limit"), 12),
      sort: sort === "title" || sort === "year" ? sort : "newest",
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
      return fail("Only artist accounts can add albums", 403);
    }

    const body = albumCreateSchema.parse(await readJson(request));
    const owned = await ownArtistId(viewer.userId);
    if (!owned || body.artistId !== owned) {
      return fail("You can only add albums to your own artist profile", 403);
    }

    const album = await Album.create({
      artist: body.artistId,
      title: body.title,
      releaseYear: body.releaseYear,
      coverUrl: body.coverUrl ?? "",
    });
    return ok({ album: await getAlbum(album._id.toString()) }, 201);
  } catch (error) {
    return handleError(error);
  }
}
