import { fail, handleError, ok, queryNumber } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { searchAll } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";
    if (!q) return fail("Enter a search term", 400);
    const type = searchParams.get("type") ?? "all";
    if (type !== "all" && type !== "track" && type !== "artist" && type !== "album") {
      return fail("Invalid search type", 400);
    }

    const viewer = await getSession();
    await connectDB();
    const result = await searchAll(
      q,
      queryNumber(searchParams.get("page"), 1),
      queryNumber(searchParams.get("limit"), 12),
      viewer?.userId ?? "",
    );
    return ok({ ...result, type });
  } catch (error) {
    return handleError(error);
  }
}
