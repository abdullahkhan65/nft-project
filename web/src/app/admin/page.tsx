import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { ADMIN_COOKIE, adminConfigured, checkToken } from "@/lib/admin-auth";
import { Dashboard } from "./Dashboard";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Chambers",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-ink px-4 py-10 font-[system-ui] text-ivory sm:px-8">
      <Suspense fallback={<p className="pt-40 text-center font-mono text-xs tracking-[0.3em] text-mute uppercase">Opening chambers…</p>}>
        <Gate />
      </Suspense>
    </main>
  );
}

async function Gate() {
  if (!adminConfigured()) {
    return (
      <div className="mx-auto max-w-md pt-32 text-center">
        <p className="eyebrow">Chambers locked</p>
        <h1 className="mt-4 font-serif text-4xl">Set an admin password first.</h1>
        <p className="mt-4 text-sm text-ivory/60">
          Add <code className="text-gold-2">ADMIN_PASSWORD=…</code> (at least 8 characters) to <code className="text-gold-2">web/.env.local</code> locally, and to your Vercel environment variables in production. Then restart the server.
        </p>
      </div>
    );
  }
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!checkToken(token)) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <LoginForm />
      </div>
    );
  }
  return <Dashboard />;
}
