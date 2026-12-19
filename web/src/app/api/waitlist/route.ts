import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Jury Pass waitlist.
 * - If SUPABASE_URL + SUPABASE_SERVICE_KEY are set, rows go to a `waitlist` table (free tier).
 *   SQL: create table waitlist (id bigint generated always as identity primary key, contact text not null,
 *        wallet text, created_at timestamptz default now());
 * - Otherwise, in local dev, rows are appended to .data/waitlist.jsonl.
 */
export async function POST(req: Request) {
  let body: { contact?: unknown; wallet?: unknown; website?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // honeypot: pretend success

  const contact = String(body.contact ?? "").trim().slice(0, 120);
  const wallet = String(body.wallet ?? "").trim().slice(0, 64);
  if (contact.length < 2) return Response.json({ ok: false, error: "Leave an X handle or email." }, { status: 400 });
  if (wallet && !/^0x[a-fA-F0-9]{40}$/.test(wallet) && !/\.eth$/i.test(wallet))
    return Response.json({ ok: false, error: "That wallet doesn't look right." }, { status: 400 });

  const row = { contact, wallet: wallet || null, created_at: new Date().toISOString() };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  try {
    if (url && key) {
      const res = await fetch(`${url}/rest/v1/waitlist`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ contact: row.contact, wallet: row.wallet }),
      });
      if (!res.ok) throw new Error(`Supabase ${res.status}`);
    } else if (process.env.NODE_ENV !== "production") {
      const dir = path.join(process.cwd(), ".data");
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, "waitlist.jsonl"), JSON.stringify(row) + "\n");
    } else {
      console.log("[waitlist]", JSON.stringify(row));
    }
  } catch (e) {
    console.error("[waitlist] failed", e);
    return Response.json({ ok: false, error: "The clerk dropped your file. Try again." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
