"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthFormProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<"listener" | "artist">("listener");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload =
      mode === "register"
        ? {
            name: String(form.get("name") ?? ""),
            email: String(form.get("email") ?? ""),
            password: String(form.get("password") ?? ""),
            role,
          }
        : {
            email: String(form.get("email") ?? ""),
            password: String(form.get("password") ?? ""),
          };

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      router.push("/home");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <main className="flex min-h-screen flex-col bg-[#000] text-white">
      <header className="flex items-center gap-2 px-6 py-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1db954] text-black">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.6 14.4a.8.8 0 0 1-1.1.3c-3-1.8-6.7-2.2-11.1-1.2a.8.8 0 1 1-.3-1.5c4.8-1.1 8.9-.6 12.2 1.4.4.2.5.7.3 1zm1.2-2.8a1 1 0 0 1-1.4.3c-3.4-2.1-8.6-2.7-12.6-1.5a1 1 0 1 1-.5-1.9c4.6-1.3 10.3-.6 14.2 1.8.5.3.6.9.3 1.3zm.1-2.9C14 8.5 7.9 8.3 4.2 9.4a1.2 1.2 0 1 1-.7-2.3c4.2-1.2 11-1 15.4 1.6a1.2 1.2 0 0 1-1.2 2z" />
          </svg>
        </span>
        <span className="text-lg font-bold tracking-tight">Spotify Reference</span>
      </header>

      <div className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center">
        <div className="w-full max-w-md rounded-2xl border border-[#2a2a2a] bg-[#181818] p-6 shadow-2xl sm:p-8">
          <h1 className="mb-1 text-3xl font-bold tracking-tight">
            {isRegister ? "Join the music" : "Welcome back"}
          </h1>
          <p className="mb-6 text-sm text-[#b3b3b3]">
            {isRegister
              ? "Create an account to build playlists and follow artists."
              : "Sign in to pick up where you left off."}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#b3b3b3]">
                    Display name
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    placeholder="Your name"
                    className="w-full rounded-md border border-[#3e3e3e] bg-[#282828] px-3 py-2.5 text-sm outline-none placeholder:text-[#777] focus:border-[#1db954]"
                  />
                </div>
                <fieldset>
                  <legend className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[#b3b3b3]">
                    Account type
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(["listener", "artist"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setRole(option)}
                        aria-pressed={role === option}
                        className={`rounded-md border px-3 py-2 text-sm capitalize transition ${
                          role === option
                            ? "border-[#1db954] bg-[#1db954]/15 text-white"
                            : "border-[#3e3e3e] bg-[#282828] text-[#b3b3b3] hover:text-white"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#b3b3b3]">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full rounded-md border border-[#3e3e3e] bg-[#282828] px-3 py-2.5 text-sm outline-none placeholder:text-[#777] focus:border-[#1db954]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#b3b3b3]">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder="••••••••"
                className="w-full rounded-md border border-[#3e3e3e] bg-[#282828] px-3 py-2.5 text-sm outline-none placeholder:text-[#777] focus:border-[#1db954]"
              />
              {isRegister && <p className="mt-1 text-xs text-[#888]">At least 8 characters</p>}
            </div>

            {error && (
              <p role="alert" className="rounded-md bg-[#3a1a1a] px-3 py-2 text-sm text-[#ff8a8a]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#1db954] px-4 py-3 text-sm font-bold text-black transition hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#b3b3b3]">
            {isRegister ? "Already have an account? " : "New to Spotify Reference? "}
            <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-white underline underline-offset-4">
              {isRegister ? "Sign in" : "Create one"}
            </Link>
          </p>

          {!isRegister && (
            <div className="mt-6 space-y-1 rounded-lg bg-[#282828] p-4 text-xs text-[#b3b3b3]">
              <p className="font-semibold text-white">Demo accounts (password123)</p>
              <p>alex@example.com · listener</p>
              <p>nova@example.com · artist</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
