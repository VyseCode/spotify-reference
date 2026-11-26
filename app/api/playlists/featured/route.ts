import { handleError, ok, queryNumber } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getFeaturedPlaylists } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const viewer = await getSession();
    const { searchParams } = new URL(request.url);
    await connectDB();
    return ok({
      playlists: await getFeaturedPlaylists(
        queryNumber(searchParams.get("limit"), 8),
        viewer?.userId ?? "",
      ),
    });
  } catch (error) {
    return handleError(error);
  }
}
