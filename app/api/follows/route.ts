import { fail, handleError, ok, queryNumber } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getFollowedArtists } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const viewer = await getSession();
    if (!viewer) return fail("You must be signed in", 401);
    const { searchParams } = new URL(request.url);
    await connectDB();
    return ok(
      await getFollowedArtists(
        viewer.userId,
        queryNumber(searchParams.get("page"), 1),
        queryNumber(searchParams.get("limit"), 12),
      ),
    );
  } catch (error) {
    return handleError(error);
  }
}
