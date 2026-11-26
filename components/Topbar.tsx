"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoutIcon, SearchIcon } from "@/components/Icons";

export function Topbar({ role }: { role: "artist" | "listener" }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 rounded-t-lg bg-[#121212]/95 px-3 backdrop-blur md:px-5">
      <form
        role="search"
        className="relative min-w-0 flex-1 md:max-w-xs"
        onSubmit={(event) => {
          event.preventDefault();
          router.push(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search");
        }}
      >
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888]" />
        <input
          aria-label="Search tracks, artists and albums"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="What do you want to play?"
          className="w-full rounded-full border border-transparent bg-[#282828] py-2 pl-9 pr-3 text-xs outline-none placeholder:text-[#888] focus:border-[#1db954] md:text-sm"
        />
      </form>

      <div className="relative ml-auto">
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label="Account menu"
          aria-expanded={menuOpen}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1db954] text-xs font-bold text-black"
        >
          A
        </button>
        {menuOpen && (
          <div className="absolute right-0 top-10 z-30 w-52 rounded-lg border border-[#333] bg-[#282828] p-2 shadow-xl">
            <Link
              href="/profile"
              onClick={() => setMenuOpen(false)}
              className="block rounded px-3 py-2 text-sm hover:bg-white/10"
            >
              Profile
            </Link>
            {role === "artist" && (
              <Link
                href="/studio"
                onClick={() => setMenuOpen(false)}
                className="block rounded px-3 py-2 text-sm hover:bg-white/10"
              >
                Artist studio
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-white/10"
            >
              <LogoutIcon className="h-4 w-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
