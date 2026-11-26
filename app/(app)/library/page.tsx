import Link from "next/link";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getLikedTracks } from "@/lib/queries";
import { TrackList } from "@/components/TrackList";
import { PlayAllButton } from "@/components/PlayButton";

export const metadata = { title: "Liked songs" };

export default async function LibraryPage({
  searchParams,
}: PageProps<"/library">) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const page = Math.max(1, Number(rawPage) || 1);
  const viewer = await getSession();
  await connectDB();
  const liked = viewer
    ? await getLikedTracks(viewer.userId, page, 12)
    : { items: [], total: 0, hasMore: false, page, limit: 12 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Liked songs</h1>
        <p className="mt-1 text-sm text-[#b3b3b3]">
          Your saved tracks · {liked.total} total
        </p>
      </div>

      <div className="flex items-center gap-3">
        <PlayAllButton tracks={liked.items} />
        <Link href="/search" className="text-xs font-semibold text-[#b3b3b3] hover:text-white hover:underline">
          Find more music
        </Link>
      </div>

      <section className="rounded-xl bg-[#181818] p-3 sm:p-5">
        {liked.items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#333] px-5 py-12 text-center text-sm text-[#b3b3b3]">
            Nothing liked yet. Tap the heart on any track to save it here.
          </div>
        ) : (
          <TrackList tracks={liked.items} numbered showPlays />
        )}
      </section>

      <nav aria-label="Pagination" className="flex items-center justify-center gap-4">
        {page > 1 ? (
          <Link href={`/library?page=${page - 1}`} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
            Previous
          </Link>
        ) : (
          <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Previous</span>
        )}
        <span className="text-xs text-[#888]">Page {page}</span>
        {liked.hasMore ? (
          <Link href={`/library?page=${page + 1}`} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
            Next
          </Link>
        ) : (
          <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Next</span>
        )}
      </nav>
    </div>
  );
}
