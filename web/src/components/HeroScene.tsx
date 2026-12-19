"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import type { HoloCardItem } from "./three/HoloCard";

const HoloCardScene = dynamic(() => import("./three/HoloCard"), { ssr: false });

const reducedMotion = (cb: () => void) => {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** WebGL hero card, with a static image while it loads or when motion is reduced. */
export function HeroScene({ items }: { items: HoloCardItem[] }) {
  const reduce = useSyncExternalStore(
    reducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  if (reduce) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={items[0].art} alt={items[0].name} className="mx-auto aspect-square w-[70%] rounded-3xl object-cover" />
    );
  }
  return <HoloCardScene items={items} />;
}
