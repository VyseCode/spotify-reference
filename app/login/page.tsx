import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Sign in · Spotify Reference" };

export default async function LoginPage() {
  if (await getSession()) redirect("/home");
  return <AuthForm mode="login" />;
}
