"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlbumIcon,
  ArtistIcon,
  HeartIcon,
  HomeIcon,
  LibraryIcon,
  LogoutIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/Icons";

type SidebarProps = {
  name: string;
  email: string;
  role: "artist" | "listener";
};

const mainLinks = [
  { href: "/home", label: "Home", Icon: HomeIcon },
  { href: "/search", label: "Search", Icon: SearchIcon },
  { href: "/library", label: "Your library", Icon: LibraryIcon },
];

export function Sidebar({ name, email, role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <nav
      aria-label="Main navigation"
      className="flex h-full flex-col gap-2 bg-[#121212] p-3 md:w-60 md:shrink-0 md:rounded-lg"
    >
      <div className="hidden px-3 pb-3 pt-2 md:block">
        <p className="text-lg font-extrabold tracking-tight">Spotify Reference</p>
      </div>

      <div className="flex gap-1 md:block md:space-y-1">
        {mainLinks.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition md:flex-none ${
                active ? "bg-[#282828] text-white" : "text-[#b3b3b3] hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden md:inline">{label}</span>
            </Link>
          );
        })}
      </div>

      <div className="mt-2 hidden border-t border-[#282828] pt-3 md:block">
        <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wide text-[#888]">
          Your collection
        </p>
        <div className="space-y-1">
          <Link
            href="/playlists?scope=mine"
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
              pathname === "/playlists" ? "text-white" : "text-[#b3b3b3] hover:text-white"
            }`}
          >
            <AlbumIcon className="h-5 w-5" />
            Playlists
          </Link>
          <Link
            href="/library"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-[#b3b3b3] hover:text-white"
          >
            <HeartIcon className="h-5 w-5" />
            Liked songs
          </Link>
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-[#b3b3b3] hover:text-white"
          >
            <ArtistIcon className="h-5 w-5" />
            Following
          </Link>
          {role === "artist" && (
            <Link
              href="/studio"
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-[#1db954] hover:text-[#1ed760]"
            >
              <PlusIcon className="h-5 w-5" />
              Artist studio
            </Link>
          )}
        </div>
      </div>

      <div className="mt-auto hidden border-t border-[#282828] px-3 pt-3 md:block">
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="truncate text-xs text-[#888]">{email}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-2 flex items-center gap-2 text-xs text-[#b3b3b3] hover:text-white"
        >
          <LogoutIcon className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </nav>
  );
}
