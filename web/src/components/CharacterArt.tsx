/* eslint-disable @next/next/no-img-element */
import { artSrc } from "@/lib/art";

/** Character art, or a locked "sealed" reveal for archetypes whose art isn't out yet. */
export function CharacterArt({ id, name, no, className = "", eager = false }: { id: string; name: string; no?: string; className?: string; eager?: boolean }) {
  const src = artSrc(id);
  if (src) return <img src={src} alt={name} loading={eager ? "eager" : "lazy"} className={`h-full w-full object-cover ${className}`} />;
  // Sealed: an empty booking photo, same height chart as the revealed mugshots.
  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#4a4843] ${className}`}>
      <div className="absolute inset-0 [background:repeating-linear-gradient(to_top,rgba(0,0,0,0.45)_0_1px,transparent_1px_12.5%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.22),transparent_70%)]" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 mx-auto h-[82%] w-auto text-[#0d0d0e]" aria-hidden>
        <circle cx="50" cy="40" r="17" fill="currentColor" />
        <path d="M14 100c0-22 16-38 36-38s36 16 36 38z" fill="currentColor" />
      </svg>
      <span className="text-display absolute top-[50.5%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-[family-name:var(--font-display)] text-[clamp(1.6rem,4vw,2.6rem)] font-extrabold text-white/30">?</span>
      <div className="absolute inset-x-0 bottom-[12%] flex justify-center">
        <span className="tag -rotate-3 border border-red/70 bg-black/60 px-2.5 py-1 text-[10px] text-red">Sealed until launch</span>
      </div>
      {no && <span className="tag absolute bottom-2 left-3 text-[10px] text-white/35">File {no}</span>}
    </div>
  );
}
