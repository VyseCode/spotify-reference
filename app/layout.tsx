import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spotify Reference",
  description: "A Spotify-inspired music catalog, playlists and player",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#000] text-white">
        {children}
      </body>
    </html>
  );
}
