import { fail, handleError, ok, queryNumber, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylist, getPlaylists } from "@/lib/queries";
import { playlistCreateSchema } from "@/lib/schemas";
import { Playlist } from "@/models/Playlist";

export async function GET(request: Request) {
  try {
    const viewer = await getSession();
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope") === "mine" ? "mine" : "public";
    if (scope === "mine" && !viewer) return fail("You must be signed in", 401);
    await connectDB();

    const sort = searchParams.get("sort");
    const result = await getPlaylists({
      scope,
      q: searchParams.get("q") ?? "",
      page: queryNumber(searchParams.get("page"), 1),
      limit: queryNumber(searchParams.get("limit"), 12),
      sort: sort === "name" || sort === "tracks" ? sort : "updated",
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
    const body = playlistCreateSchema.parse(await readJson(request));
    await connectDB();

    const playlist = await Playlist.create({
      owner: viewer.userId,
      name: body.name,
      description: body.description,
      isPublic: body.isPublic,
    });
    return ok(
      { playlist: await getPlaylist(playlist._id.toString(), viewer.userId) },
      201,
    );
  } catch (error) {
    return handleError(error);
  }
}
