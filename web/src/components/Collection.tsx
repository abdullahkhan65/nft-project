"use client";

import { useState } from "react";
import { CharacterArt } from "./CharacterArt";
import { Tilt } from "./motion";
import { type CardArchetype, RarityPill } from "./VerdictCard";

const FILTERS = ["All", "Common", "Uncommon", "Rare", "Legendary"] as const;

export function Collection({ items, ready }: { items: (CardArchetype & { sentence: string })[]; ready: string[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const shown = items.filter((a) => filter === "All" || a.rarity === filter);
  const readySet = new Set(ready);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = f === "All" ? items.length : items.filter((a) => a.rarity === f).length;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-2 text-[13px] transition ${filter === f ? "border-fg bg-fg text-bg" : "border-edge-2 text-fg-2 hover:border-fg/40 hover:text-fg"}`}
            >
              {f} <span className="ml-1 opacity-50">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((a) => {
          const sealed = !readySet.has(a.id);
          return (
            <Tilt key={a.id} max={8} className="h-full rounded-2xl">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-edge bg-bg-2">
                <div className="relative aspect-square overflow-hidden">
                  <CharacterArt id={a.id} name={a.name} no={a.no} className="transition duration-700 group-hover:scale-[1.04]" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
                    <span className="tag rounded-full bg-black/55 px-2 py-1 text-[10px] text-white backdrop-blur">{a.no}</span>
                    <RarityPill rarity={a.rarity} />
                  </div>
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/85 via-black/20 to-transparent p-4 opacity-0 transition duration-300 group-hover:opacity-100">
                    <p className="text-[13px] leading-snug text-white/90">{sealed ? "Sealed until launch. Get judged to find out if it's you." : a.tagline}</p>
                  </div>
                </div>
                <div className="flex-1 p-3.5 sm:p-4">
                  <h3 className="display text-[13px] !leading-[1.1] sm:text-[16px]">{a.name}</h3>
                </div>
              </article>
            </Tilt>
          );
        })}
      </div>
    </div>
  );
}
