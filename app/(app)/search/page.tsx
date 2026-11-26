import Link from "next/link";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { searchAll } from "@/lib/queries";
import { Cover } from "@/components/Cover";
import { TrackList } from "@/components/TrackList";
import { formatCount } from "@/lib/format";

export const metadata = { title: "Search" };

const tabs = [
  { key: "all", label: "All" },
  { key: "track", label: "Tracks" },
  { key: "artist", label: "Artists" },
  { key: "album", label: "Albums" },
];

export default async function SearchPage({
  searchParams,
}: PageProps<"/search">) {
  const params = await searchParams;
  const q = Array.isArray(params.q) ? params.q[0] : (params.q ?? "");
  const rawType = Array.isArray(params.type) ? params.type[0] : params.type;
  const type = tabs.some((tab) => tab.key === rawType) ? rawType! : "all";
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const page = Math.max(1, Number(rawPage) || 1);

  const viewer = await getSession();
  await connectDB();
  const result = q.trim()
    ? await searchAll(q.trim(), page, 12, viewer?.userId ?? "")
    : null;

  const href = (nextType: string, nextPage = 1) =>
    `/search?q=${encodeURIComponent(q.trim())}&type=${nextType}&page=${nextPage}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Search</h1>
        <p className="mt-1 text-sm text-[#b3b3b3]">
          {q.trim() ? `Results for “${q.trim()}”` : "Search tracks, artists and albums."}
        </p>
      </div>

      <nav aria-label="Search filters" className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={href(tab.key)}
            aria-current={type === tab.key ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              type === tab.key
                ? "bg-[#1db954] text-black"
                : "bg-[#282828] text-[#b3b3b3] hover:text-white"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {!result ? (
        <div className="rounded-xl bg-[#181818] p-8 text-center text-sm text-[#b3b3b3]">
          Type something into the search bar above to get started.
        </div>
      ) : (
        <>
          {(type === "all" || type === "track") && (
            <section className="rounded-xl bg-[#181818] p-4 sm:p-5">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-lg font-bold">Tracks</h2>
                <span className="text-xs text-[#888]">{result.tracks.total} found</span>
              </div>
              <TrackList tracks={result.tracks.items} showPlays />
            </section>
          )}

          {(type === "all" || type === "artist") && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Artists</h2>
              {result.artists.items.length === 0 ? (
                <p className="rounded-lg bg-white/5 p-5 text-sm text-[#b3b3b3]">No artists found.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {result.artists.items.map((artist) => (
                    <Link
                      key={artist.id}
                      href={`/artist/${artist.id}`}
                      className="rounded-xl bg-[#181818] p-4 text-center transition hover:bg-[#282828]"
                    >
                      <Cover seed={artist.id} label={artist.name} className="mx-auto mb-3 aspect-square w-full" rounded="rounded-full" />
                      <p className="truncate font-bold">{artist.name}</p>
                      <p className="mt-1 text-xs text-[#888]">
                        {formatCount(artist.followersCount)} followers
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {(type === "all" || type === "album") && (
            <section>
              <h2 className="mb-3 text-lg font-bold">Albums</h2>
              {result.albums.items.length === 0 ? (
                <p className="rounded-lg bg-white/5 p-5 text-sm text-[#b3b3b3]">No albums found.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {result.albums.items.map((album) => (
                    <Link
                      key={album.id}
                      href={`/album/${album.id}`}
                      className="rounded-xl bg-[#181818] p-4 transition hover:bg-[#282828]"
                    >
                      <Cover seed={album.id} label={album.title} className="mb-3 aspect-square w-full" rounded="rounded-lg" />
                      <p className="truncate font-bold">{album.title}</p>
                      <p className="mt-1 truncate text-xs text-[#888]">{album.artistName}</p>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          <nav aria-label="Pagination" className="flex items-center justify-center gap-4 pt-2">
            {page > 1 ? (
              <Link href={href(type, page - 1)} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
                Previous
              </Link>
            ) : (
              <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Previous</span>
            )}
            <span className="text-xs text-[#b3b3b3]">Page {page}</span>
            {result.tracks.hasMore || result.artists.hasMore || result.albums.hasMore ? (
              <Link href={href(type, page + 1)} className="rounded-full border border-[#3e3e3e] px-4 py-2 text-xs font-bold hover:border-white">
                Next
              </Link>
            ) : (
              <span className="rounded-full border border-[#282828] px-4 py-2 text-xs text-[#666]">Next</span>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
