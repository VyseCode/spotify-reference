import { fail, handleError, ok, queryNumber, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ownArtistId } from "@/lib/authz";
import { getArtist, getArtists } from "@/lib/queries";
import { artistCreateSchema } from "@/lib/schemas";
import { Artist } from "@/models/Artist";

export async function GET(request: Request) {
  try {
    const viewer = await getSession();
    await connectDB();
    const { searchParams } = new URL(request.url);
    const sort = searchParams.get("sort");
    const result = await getArtists({
      q: searchParams.get("q") ?? "",
      page: queryNumber(searchParams.get("page"), 1),
      limit: queryNumber(searchParams.get("limit"), 12),
      sort: sort === "name" || sort === "newest" ? sort : "followers",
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
      return fail("Only artist accounts can create a profile", 403);
    }

    const body = artistCreateSchema.parse(await readJson(request));
    if (await ownArtistId(viewer.userId)) {
      return fail("You already have an artist profile", 409);
    }

    const artist = await Artist.create({
      owner: viewer.userId,
      name: body.name,
      bio: body.bio,
      genres: body.genres,
      avatarUrl: body.avatarUrl ?? "",
      coverUrl: body.coverUrl ?? "",
    });
    return ok(await getArtist(artist._id.toString(), viewer.userId), 201);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return fail("You already have an artist profile", 409);
    }
    return handleError(error);
  }
}
