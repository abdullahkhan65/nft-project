import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="border-t border-edge">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <p className="display text-[clamp(3rem,10vw,8rem)] leading-[0.85] text-fg/90">{BRAND.name}</p>
          <div className="flex gap-6 text-[14px] text-fg-2">
            <a href={BRAND.x} className="hover:text-fg" target="_blank" rel="noreferrer">X</a>
            <a href={BRAND.telegram} className="hover:text-fg" target="_blank" rel="noreferrer">Telegram</a>
            <Link href="/#faq" className="hover:text-fg">FAQ</Link>
          </div>
        </div>
        <p className="mt-10 max-w-3xl text-[12px] leading-relaxed text-fg-3">{BRAND.disclaimer}</p>
      </div>
    </footer>
  );
}
