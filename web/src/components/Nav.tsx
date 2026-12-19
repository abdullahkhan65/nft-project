"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";

const LINKS = [
  { href: "/#collection", label: "Collection" },
  { href: "/#how", label: "How it works" },
  { href: "/#jury", label: BRAND.passName },
  { href: "/#faq", label: "FAQ" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled ? "border-b border-edge bg-bg/85 backdrop-blur-md" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <svg viewBox="0 0 100 100" className="h-6 w-6" aria-hidden>
            <path d="M14 18h19l17 44 17-44h19L59 86H41z" fill="#ff3d2e" />
          </svg>
          <span className="display text-[19px]">{BRAND.name}</span>
        </Link>
        <nav className="hidden items-center gap-8 text-[14px] text-fg-2 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-fg">
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/#judge" className="rounded-full bg-fg px-4 py-2 text-[13px] font-semibold text-bg transition hover:bg-red hover:text-white">
          Get judged
        </Link>
      </div>
    </header>
  );
}
