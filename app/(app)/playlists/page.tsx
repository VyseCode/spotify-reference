import Link from "next/link";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getPlaylists } from "@/lib/queries";
import { PlaylistCard } from "@/components/PlaylistCard";
import { CreatePlaylistForm } from "@/components/CreatePlaylistForm";

export const metadata = { title: "Playlists" };

export default async function PlaylistsPage({
  searchParams,
}: PageProps<"/playlists">) {
  const params = await searchParams;
  const scope = Array.isArray(params.scope) ? params.scope[0] : params.scope;
  const sort = Array.isArray(params.sort) ? params.sort[0] : params.sort;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const mode = scope === "mine" ? "mine" : "public";
  const ordering = sort === "name" || sort === "tracks" ? sort : "updated";
  const page = Math.max(1, Number(rawPage) || 1);
  const viewer = await getSession();
  await connectDB();
  const result = await getPlaylists({
    scope: mode,
    sort: ordering,
    page,
    limit: 12,
    viewerId: viewer?.userId ?? "",
  });

  const href = (next: { scope?: string; sort?: string; page?: number }) => {
    const query = new URLSearchParams({
      scope: next.scope ?? mode,
      sort: next.sort ?? ordering,
      page: String(next.page ?? 1),
    });
    return `/playlists?${query.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Playlists</h1>
          <p className="mt-1 text-sm text-[#b3b3b3]">
            {mode === "mine" ? "Everything you've created." : "Public playlists from the community."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={href({ scope: "public" })}
            aria-current={mode === "public" ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-xs font-bold ${mode === "public" ? "bg-[#1db954] text-black" : "bg-[#282828] text-[#b3b3b3] hover:text-white"}`}
          >
            Discover
          </Link>
          <Link
            href={href({ scope: "mine" })}
            aria-current={mode === "mine" ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-xs font-bold ${mode === "mine" ? "bg-[#1db954] text-black" : "bg-[#282828] text-[#b3b3b3] hover:text-white"}`}
          >
            Yours
          </Link>
        </div>
      </div>

      {mode === "mine" && viewer && <CreatePlaylistForm />}

      <nav aria-label="Sort playlists" className="flex gap-2">
        {(["updated", "name"] as const).map((option) => (
          <Link
            key={option}
            href={href({ sort: option })}
            aria-current={ordering === option ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              ordering === option ? "bg-white/15 text-white" : "text-[#888] hover:text-white"
            }`}
          >
            {option === "updated" ? "Recently updated" : "Name A–Z"}
          </Link>
        ))}
      </nav>

      {result.items.length === 0 ? (
        <div className="rounded-xl bg-[#181818] p-8 text-center text-sm text-[#b3b3b3]">
          {mode === "mine"
            ? "You don't have any playlists yet."
            : "No public playlists yet. Be the first to share one."}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {result.items.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </div>
      )}

      <nav aria-label="Pagination" className="flex items-center justify-center gap-4">
        {page > 1 ? (
          <Link href={href({ page: page - 1 })} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
            Previous
          </Link>
        ) : (
          <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Previous</span>
        )}
        <span className="text-xs text-[#888]">Page {page} · {result.total} playlists</span>
        {result.hasMore ? (
          <Link href={href({ page: page + 1 })} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
            Next
          </Link>
        ) : (
          <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Next</span>
        )}
      </nav>
    </div>
  );
}
