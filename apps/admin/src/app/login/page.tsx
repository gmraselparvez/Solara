import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-5 py-16">
      <div className="w-full max-w-sm rounded-card border border-line bg-white p-8 shadow-card">
        <p className="text-eyebrow text-gold">SALORA</p>
        <h1 className="mt-1 text-title text-brand">Dashboard</h1>
        <p className="mt-1 text-small text-ink-muted">Sign in to edit the website, menu and prices.</p>
        <LoginForm next={typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/"} />
      </div>
    </main>
  );
}
