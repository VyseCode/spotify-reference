import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#000] px-6 text-center text-white">
      <p className="text-6xl font-extrabold text-[#1db954]">404</p>
      <h1 className="text-2xl font-bold">Couldn&apos;t find that page</h1>
      <p className="max-w-md text-sm text-[#b3b3b3]">
        The artist, album, playlist or track you&apos;re looking for may have been removed or is private.
      </p>
      <Link
        href="/home"
        className="rounded-full bg-[#1db954] px-6 py-2.5 text-sm font-bold text-black hover:bg-[#1ed760]"
      >
        Back to home
      </Link>
    </main>
  );
}
