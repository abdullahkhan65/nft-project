import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { ShareActions } from "@/components/ShareActions";
import { Tilt } from "@/components/motion";
import { plainArchetype, VerdictCard } from "@/components/VerdictCard";
import { WalletForm } from "@/components/WalletForm";
import { getVerdict } from "@/lib/analyze";
import { ARCHETYPE_BY_ID } from "@/lib/archetypes";
import { BRAND } from "@/lib/brand";
import { resolveTarget } from "@/lib/ens";

export async function generateMetadata({ params }: PageProps<"/v/[address]">): Promise<Metadata> {
  const { address } = await params;
  const who = decodeURIComponent(address);
  const title = `The verdict on ${who.length > 20 ? `${who.slice(0, 6)}…${who.slice(-4)}` : who}`;
  const image = `/api/card/${encodeURIComponent(who)}`;
  return {
    title,
    description: `The Court has ruled. ${BRAND.tagline}`,
    openGraph: { title, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}

export default function VerdictPage({ params }: PageProps<"/v/[address]">) {
  return (
    <>
      <Nav />
      <main className="relative min-h-screen overflow-hidden px-5 pt-28 pb-24 sm:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_50%_at_25%_30%,rgba(255,61,46,0.14),transparent_70%)]" />
        <div className="relative mx-auto max-w-6xl">
          <Suspense fallback={<Deliberating />}>
            <Result params={params} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}

async function Result({ params }: { params: Promise<{ address: string }> }) {
  await connection(); // verdicts are computed per request
  const { address: raw } = await params;
  const target = await resolveTarget(raw);

  if (!target) {
    return (
      <div className="mx-auto max-w-xl py-16">
        <p className="tag text-red">Case dismissed</p>
        <h1 className="display mt-4 text-5xl">We can&apos;t find that wallet.</h1>
        <p className="mt-4 text-fg-2">That isn&apos;t a valid address or a registered ENS name.</p>
        <div className="mt-10">
          <WalletForm />
        </div>
      </div>
    );
  }

  const v = await getVerdict(target.address);
  const a = ARCHETYPE_BY_ID[v.archetypeId];
  const runner = ARCHETYPE_BY_ID[v.runnerUpId];
  const defendant = target.ens ?? v.short;
  const pageUrl = `${BRAND.url}/v/${target.ens ?? target.address}`;
  const shareText = `I got judged. I'm ${a.name}.\n\n"${a.tagline}"\n\nWhat's yours?`;
  const mintLive = !!process.env.NEXT_PUBLIC_CARDS_CONTRACT;

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-16">
      <div>
        <Tilt max={6} className="rounded-[22px]">
          <VerdictCard data={{ archetype: plainArchetype(a), caseNo: v.caseNo, short: defendant, charges: v.charges, evidence: v.evidence, sentence: v.sentence, severity: v.severity }} />
        </Tilt>
        {(v.stats.sampleData || v.stats.partial) && (
          <p className="mt-4 rounded-xl border border-edge-2 bg-bg-2 px-4 py-3 text-[13px] leading-relaxed text-fg-2">
            {v.stats.sampleData
              ? "Chain data was unavailable, so this is a simulated verdict. Try again in a minute for the real one."
              : "One chain's data was unavailable, so this verdict is based on partial evidence."}
          </p>
        )}
      </div>

      <div className="lg:sticky lg:top-24">
        <p className="tag text-fg-3">The verdict on {defendant}</p>
        <h1 className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)]">{a.name}</h1>
        <p className="mt-4 text-xl text-fg-2">{a.tagline}</p>

        <div className="mt-10 rounded-2xl border border-edge bg-bg-2 p-6">
          <p className="tag text-red">Opinion of the court</p>
          <p className="mt-3 text-[17px] leading-relaxed text-fg/90">{v.opinion}</p>
          <dl className="mt-6 grid gap-4 border-t border-edge pt-5 text-[14px] sm:grid-cols-2">
            <div>
              <dt className="tag text-[10px] text-fg-3">Redeeming quality</dt>
              <dd className="mt-1 text-fg-2">{v.redeemingQuality}</dd>
            </div>
            <div>
              <dt className="tag text-[10px] text-fg-3">Also suspected of</dt>
              <dd className="mt-1 text-fg-2">{runner.name}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6">
          <ShareActions url={pageUrl} text={shareText} imageUrl={`/api/card/${target.address}`} filename={`verdict-${a.id}.png`} />
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-red/50 bg-red/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">Mint this card</p>
            <p className="mt-1 text-[14px] text-fg-2">
              Own your verdict on {BRAND.chain} for {BRAND.cardPriceUsd}.
            </p>
          </div>
          <button disabled={!mintLive} className="shrink-0 rounded-xl bg-red px-5 py-3 text-[14px] font-semibold text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
            {mintLive ? "Mint card" : "Minting opens soon"}
          </button>
        </div>
        <p className="mt-8 text-[14px] text-fg-3">
          Judge another wallet?{" "}
          <Link href="/#judge" className="text-fg underline underline-offset-4 hover:text-red">
            Back to the homepage
          </Link>
        </p>
      </div>
    </div>
  );
}

function Deliberating() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="h-16 w-16 animate-spin rounded-full border-2 border-edge-2 border-t-red" />
      <h1 className="display mt-8 text-4xl sm:text-5xl">Reading the record…</h1>
      <p className="mt-3 max-w-md text-fg-2">Every transaction on Ethereum and Base. Counting failed swaps. Judging silently.</p>
    </div>
  );
}
