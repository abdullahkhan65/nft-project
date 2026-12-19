"use client";

import { useState } from "react";

export function ShareActions({ url, text, imageUrl, filename }: { url: string; text: string; imageUrl: string; filename: string }) {
  const [copied, setCopied] = useState(false);
  const x = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  const fc = `https://farcaster.xyz/~/compose?text=${encodeURIComponent(text)}&embeds[]=${encodeURIComponent(url)}`;
  const btn = "flex items-center justify-center rounded-xl border border-edge-2 px-4 py-3 text-[14px] font-medium text-fg/90 transition hover:border-fg/40 hover:bg-bg-3";

  return (
    <div className="grid grid-cols-2 gap-2.5">
      <a href={x} target="_blank" rel="noreferrer" className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-fg px-4 py-3.5 text-[15px] font-semibold text-bg transition hover:bg-red hover:text-white">
        Post your verdict on X
      </a>
      <a href={fc} target="_blank" rel="noreferrer" className={btn}>
        Farcaster
      </a>
      <button
        className={btn}
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
      >
        {copied ? "Copied" : "Copy link"}
      </button>
      <a href={imageUrl} download={filename} className={`${btn} col-span-2`}>
        Download card image
      </a>
    </div>
  );
}
