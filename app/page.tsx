import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Spotify Reference" };

export default async function HomePage() {
  if (await getSession()) redirect("/home");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#000] px-6 text-center text-white">
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-[#1db954]">
        Spotify-inspired reference app
      </p>
      <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
        Your music, your playlists, your queue.
      </h1>
      <p className="mt-5 max-w-xl text-sm text-[#b3b3b3] sm:text-base">
        Browse artists and albums, build playlists, follow your favorites and
        keep a persistent player going while you explore.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href="/login"
          className="rounded-full bg-[#1db954] px-8 py-3 text-sm font-bold text-black hover:bg-[#1ed760]"
        >
          Sign in
        </a>
        <a
          href="/register"
          className="rounded-full border border-[#3e3e3e] px-8 py-3 text-sm font-bold text-white hover:border-white"
        >
          Create account
        </a>
      </div>
    </main>
  );
}
