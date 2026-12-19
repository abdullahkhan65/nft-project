"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export const valid = (v: string) => /^0x[a-fA-F0-9]{40}$/.test(v) || /^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/i.test(v);

const EXAMPLES = ["vitalik.eth", "jesse.base.eth"];

export function WalletForm({ id, examples = true }: { id?: string; examples?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const go = (raw: string) => {
    const v = raw.trim();
    if (!valid(v)) return setError("Paste a 0x address or an ENS name, like vitalik.eth");
    setError(null);
    start(() => router.push(`/v/${encodeURIComponent(v.toLowerCase())}`));
  };

  return (
    <form
      id={id}
      onSubmit={(e) => {
        e.preventDefault();
        go(value);
      }}
      className="w-full scroll-mt-28"
    >
      <div className="flex items-center gap-2 rounded-2xl border border-edge-2 bg-bg-2/80 p-2 backdrop-blur transition focus-within:border-fg/40">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Paste a wallet or ENS name"
          spellCheck={false}
          autoComplete="off"
          aria-label="Wallet address or ENS name"
          className="min-w-0 flex-1 bg-transparent px-3 py-3 font-mono text-[15px] placeholder:font-sans placeholder:text-fg-3 focus:outline-none"
        />
        <button disabled={pending} className="shrink-0 rounded-xl bg-red px-5 py-3 text-[14px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60 sm:px-6">
          {pending ? "Judging…" : "Judge it"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[13px] text-fg-3">
        {error ? (
          <span className="text-red">{error}</span>
        ) : (
          <>
            <span>Read-only. No wallet connection.</span>
            {examples && (
              <>
                <span aria-hidden>·</span>
                <span>Try</span>
                {EXAMPLES.map((ex) => (
                  <button key={ex} type="button" onClick={() => go(ex)} className="font-mono text-fg-2 underline decoration-fg-3 underline-offset-4 hover:text-fg">
                    {ex}
                  </button>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </form>
  );
}
