"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="gold-border mx-auto w-full max-w-sm rounded-3xl bg-ink-2 p-8">
      <p className="eyebrow">Judge&apos;s chambers</p>
      <h1 className="mt-3 font-serif text-4xl">Restricted.</h1>
      <p className="mt-2 text-sm text-ivory/60">Only the presiding judge may enter.</p>
      <input
        type="password"
        name="password"
        required
        autoFocus
        autoComplete="current-password"
        placeholder="Password"
        className="mt-8 w-full rounded-xl border border-line bg-ink px-4 py-3.5 text-sm text-ivory placeholder:text-mute focus:border-gold/60 focus:outline-none"
      />
      <button disabled={pending} className="mt-4 w-full rounded-xl bg-gradient-to-b from-gold-2 to-gold py-3.5 text-sm font-medium text-ink transition hover:brightness-110 disabled:opacity-60">
        {pending ? "Verifying…" : "Enter chambers"}
      </button>
      {state?.error && <p className="mt-3 text-xs text-[#e48a7f]">{state.error}</p>}
    </form>
  );
}
