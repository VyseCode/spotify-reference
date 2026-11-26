import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Types } from "mongoose";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { PlayerBar } from "@/components/PlayerBar";
import { PlayerProvider } from "@/components/PlayerProvider";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session || !Types.ObjectId.isValid(session.userId)) redirect("/login");

  await connectDB();
  const user = await User.findById(session.userId)
    .select("name email role")
    .lean();
  if (!user) redirect("/login");

  return (
    <PlayerProvider>
      <div className="min-h-screen bg-[#000] text-white">
        <div className="flex gap-2 p-2 pb-24 md:p-3 md:pb-28">
          <Sidebar name={user.name} email={user.email} role={user.role} />
          <main className="min-w-0 flex-1 overflow-hidden rounded-lg bg-gradient-to-b from-[#1f1f1f] to-[#121212]">
            <Topbar role={user.role} />
            <div className="px-3 pb-12 pt-2 md:px-5 md:pt-4">{children}</div>
          </main>
        </div>
        <PlayerBar />
      </div>
    </PlayerProvider>
  );
}
