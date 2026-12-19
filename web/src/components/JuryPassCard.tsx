import { BRAND } from "@/lib/brand";

/** The Jury Pass: a black metal card. */
export function JuryPassCard() {
  return (
    <div className="relative aspect-[1.586] w-full overflow-hidden rounded-[20px] border border-edge-2 bg-[linear-gradient(135deg,#1d1d20_0%,#0b0b0c_50%,#18181b_100%)] shadow-[0_40px_100px_-30px_rgba(0,0,0,1)]">
      <div className="absolute inset-0 opacity-[0.06] [background:repeating-linear-gradient(90deg,#fff_0_1px,transparent_1px_3px)]" />
      <svg viewBox="0 0 100 100" className="absolute -right-[8%] -bottom-[22%] w-[62%] opacity-[0.09]" aria-hidden>
        <path d="M14 18h19l17 44 17-44h19L59 86H41z" fill="#fff" />
      </svg>
      <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="tag text-fg-3">{BRAND.name}</p>
            <p className="display mt-1.5 text-[clamp(1.6rem,4vw,2.4rem)]">{BRAND.passName}</p>
          </div>
          <div className="h-9 w-12 rounded-md bg-[linear-gradient(135deg,#d9d6cf,#8d8a84_50%,#c9c6bf)] opacity-90" />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="tag text-[10px] text-fg-3">Seat</p>
            <p className="font-mono text-lg tracking-[0.15em]">001 / {BRAND.passSupply}</p>
          </div>
          <p className="tag rounded-full bg-red px-2.5 py-1 text-[10px] text-white">Founding</p>
        </div>
      </div>
    </div>
  );
}
