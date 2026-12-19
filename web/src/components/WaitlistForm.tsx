"use client";

import { useState } from "react";

const field = "w-full rounded-xl border border-edge-2 bg-bg px-4 py-3.5 text-[15px] placeholder:text-fg-3 focus:border-fg/40 focus:outline-none";

export function WaitlistForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  if (state === "done") {
    return (
      <div className="rounded-2xl border border-edge-2 bg-bg-2 p-6">
        <p className="display text-2xl">Seat reserved.</p>
        <p className="mt-2 text-[15px] text-fg-2">You&apos;re on the founding list. We&apos;ll reach out before the Pass mint opens.</p>
      </div>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setState("sending");
        try {
          const res = await fetch("/api/waitlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contact: fd.get("contact"), wallet: fd.get("wallet"), website: fd.get("website") }),
          });
          const json = (await res.json()) as { ok: boolean; error?: string };
          if (!json.ok) throw new Error(json.error);
          setState("done");
        } catch (err) {
          setMsg(err instanceof Error && err.message ? err.message : "Something went wrong. Try again.");
          setState("error");
        }
      }}
    >
      <input name="contact" required placeholder="X handle or email" className={field} />
      <input name="wallet" placeholder="Wallet for the founding list (optional)" spellCheck={false} className={`${field} font-mono placeholder:font-sans`} />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button disabled={state === "sending"} className="w-full rounded-xl bg-fg py-3.5 text-[15px] font-semibold text-bg transition hover:bg-red hover:text-white disabled:opacity-60">
        {state === "sending" ? "Reserving…" : "Join the founding list"}
      </button>
      {state === "error" && <p className="text-[13px] text-red">{msg}</p>}
    </form>
  );
}
