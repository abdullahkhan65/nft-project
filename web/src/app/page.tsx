import { Collection } from "@/components/Collection";
import { Footer } from "@/components/Footer";
import { HeroScene } from "@/components/HeroScene";
import { JuryPassCard } from "@/components/JuryPassCard";
import { Reveal, Tilt } from "@/components/motion";
import { Nav } from "@/components/Nav";
import { plainArchetype, VerdictCard } from "@/components/VerdictCard";
import { WaitlistForm } from "@/components/WaitlistForm";
import { WalletForm } from "@/components/WalletForm";
import { ARCHETYPES } from "@/lib/archetypes";
import { ART_READY, artSrc } from "@/lib/art";
import { BRAND } from "@/lib/brand";
import { sampleCards } from "@/lib/showcase";

const MEASURES = ["Hold time", "Gas burned", "Failed transactions", "3 A.M. signatures", "Tokens touched", "NFT flips", "Airdrop farming", "Contracts deployed", "Wallet age", "Spam received"];

const PERKS = [
  { title: "Wallet alerts", body: "Watch any wallet. Get pinged on Telegram the moment it moves." },
  { title: "Risk scanner", body: "Paste a token before you ape. See holder concentration, honeypot flags and deployer history." },
  { title: "Monthly re-trial", body: "Your Pass carries your card, and it updates every month as your trading changes." },
  { title: "The vote", body: "Holders decide which archetypes get added next, and the winner names it." },
];

const ROADMAP = [
  { when: "Live", title: "Free verdicts", body: "Any wallet on Ethereum or Base. Shareable cards." },
  { when: "Next", title: "Mint your card", body: `Open edition on ${BRAND.chain}, about ${BRAND.cardPriceUsd}.` },
  { when: "Soon", title: `${BRAND.passName} mint`, body: `${BRAND.passSupply} seats. Founding list first.` },
  { when: "Soon", title: "Holder tools", body: "Alerts, risk scanner, smart-wallet feed." },
  { when: "Later", title: "Season 2", body: "New archetypes voted in by holders." },
];

const FAQ = [
  { q: "Do I need to connect my wallet?", a: "No. Verdicts only read public on-chain data. You connect a wallet only if you choose to mint." },
  { q: "Which chains are covered?", a: "Ethereum mainnet and Base." },
  { q: "Can I check someone else's wallet?", a: "Any public wallet can be judged. Keep it savage but classy." },
  { q: `What is the ${BRAND.passName}?`, a: `A ${BRAND.passSupply}-seat membership on ${BRAND.chain} at ${BRAND.passPriceEth} ETH that unlocks the holder tools and votes. It's access to tools and a community, not an investment, and it promises no return.` },
  { q: "Is this financial advice?", a: "No. It's a roast backed by real data. Verdicts are entertainment and analytics." },
];

export default function Home() {
  const withArt = ARCHETYPES.filter((a) => ART_READY.has(a.id));
  const heroItems = withArt.map((a) => ({ id: a.id, no: a.no, name: a.name, rarity: a.rarity, tagline: a.tagline, art: artSrc(a.id)! }));
  const sample = sampleCards(1, ART_READY)[0];
  const collection = ARCHETYPES.map((a) => ({ ...plainArchetype(a), sentence: a.sentence }));
  const sealed = ARCHETYPES.length - withArt.length;

  return (
    <>
      <Nav />
      <main>
        {/* ---------- HERO ---------- */}
        <section className="relative overflow-hidden pt-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_75%_45%,rgba(255,61,46,0.16),transparent_70%)]" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(var(--color-edge-2)_1px,transparent_1px),linear-gradient(90deg,var(--color-edge-2)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(70%_70%_at_50%_40%,#000,transparent)]" />
          <div className="relative mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-6 px-5 pb-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="relative z-10 pt-12 lg:pt-8">
              <Reveal>
                <p className="tag inline-flex items-center gap-2 rounded-full border border-edge-2 px-3 py-1.5 text-fg-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-red" /> Season 1 · {ARCHETYPES.length} archetypes · Ethereum + Base
                </p>
              </Reveal>
              <Reveal delay={0.05}>
                <h1 className="display mt-6 text-[clamp(3rem,6.4vw,6.1rem)]">
                  Your wallet
                  <br />
                  has a <span className="text-red">record.</span>
                </h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-lg text-[18px] leading-relaxed text-fg-2">
                  Paste any wallet. We read its entire on-chain history and turn it into a collectible character card, with charges, evidence and a sentence. Savage, accurate, and yours to mint.
                </p>
              </Reveal>
              <Reveal delay={0.15} className="mt-8 max-w-xl">
                <WalletForm id="judge" />
              </Reveal>
              <Reveal delay={0.2}>
                <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-edge pt-6">
                  {[
                    [String(ARCHETYPES.length), "Archetypes"],
                    [String(BRAND.passSupply), "Jury Passes"],
                    ["$0", "To get judged"],
                  ].map(([n, l]) => (
                    <div key={l}>
                      <dt className="display text-3xl">{n}</dt>
                      <dd className="mt-1 text-[13px] text-fg-3">{l}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>
            <div className="relative h-[480px] sm:h-[600px] lg:h-[720px]">
              <HeroScene items={heroItems} />
            </div>
          </div>
        </section>

        {/* ---------- THE LINEUP ---------- */}
        <section aria-label="The lineup" className="border-y border-edge py-10">
          <div className="mx-auto flex max-w-7xl items-baseline justify-between px-5 sm:px-8">
            <p className="tag text-fg-3">Booked this season</p>
            <p className="tag text-fg-3">{String(withArt.length).padStart(2, "0")} / 16 on file</p>
          </div>
          <div className="mx-auto mt-6 flex max-w-7xl snap-x gap-3 overflow-x-auto px-5 pb-2 sm:px-8 lg:grid lg:grid-cols-7 lg:overflow-visible">
            {withArt.map((a) => (
              <figure key={a.id} className="w-40 shrink-0 snap-start sm:w-48 lg:w-auto">
                <div className="overflow-hidden rounded-md border border-edge">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={artSrc(a.id)!} alt={a.name} loading="lazy" className="aspect-square w-full object-cover grayscale-[0.2] transition duration-500 hover:grayscale-0" />
                </div>
                <figcaption className="mt-2 border-l-2 border-red pl-2">
                  <span className="tag block text-fg-3">Art. {a.no}</span>
                  <span className="mt-0.5 block text-[13px] leading-tight text-fg-2">{a.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ---------- HOW ---------- */}
        <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-28 sm:px-8">
          <div className="grid gap-16 lg:grid-cols-[1fr_440px]">
            <div>
              <Reveal>
                <p className="tag text-red">How it works</p>
                <h2 className="display mt-4 text-[clamp(2.4rem,5vw,4.5rem)]">
                  Ten seconds.
                  <br />
                  No mercy.
                </h2>
              </Reveal>
              <ol className="mt-14 space-y-12">
                <Reveal>
                  <li className="grid grid-cols-[64px_1fr] gap-4">
                    <span className="display text-4xl text-fg/25">01</span>
                    <div>
                      <h3 className="text-xl font-semibold">Paste a wallet</h3>
                      <p className="mt-2 max-w-md text-fg-2">Yours, a friend&apos;s, or that influencer who swore they never sell. Any address or ENS name works, and nothing is connected or signed.</p>
                    </div>
                  </li>
                </Reveal>
                <Reveal>
                  <li className="grid grid-cols-[64px_1fr] gap-4">
                    <span className="display text-4xl text-fg/25">02</span>
                    <div>
                      <h3 className="text-xl font-semibold">We read the whole record</h3>
                      <p className="mt-2 max-w-md text-fg-2">Every transaction on Ethereum and Base, scored against {ARCHETYPES.length} archetypes:</p>
                      <div className="mt-4 flex max-w-lg flex-wrap gap-2">
                        {MEASURES.map((m) => (
                          <span key={m} className="rounded-full border border-edge-2 px-3 py-1 text-[13px] text-fg-2">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </li>
                </Reveal>
                <Reveal>
                  <li className="grid grid-cols-[64px_1fr] gap-4">
                    <span className="display text-4xl text-fg/25">03</span>
                    <div>
                      <h3 className="text-xl font-semibold">Get your card</h3>
                      <p className="mt-2 max-w-md text-fg-2">
                        Your character, three charges backed by your own numbers, and a sentence. Share it free, or mint it on {BRAND.chain} for {BRAND.cardPriceUsd}.
                      </p>
                    </div>
                  </li>
                </Reveal>
              </ol>
            </div>
            <Reveal delay={0.1} className="lg:sticky lg:top-24 lg:self-start">
              <Tilt max={6} className="rounded-[22px]">
                <VerdictCard data={sample} hideEvidence />
              </Tilt>
              <p className="tag mt-4 text-center text-fg-3">Example card · sample wallet</p>
            </Reveal>
          </div>
        </section>

        {/* ---------- COLLECTION ---------- */}
        <section id="collection" className="scroll-mt-20 border-t border-edge">
          <div className="mx-auto max-w-7xl px-5 py-28 sm:px-8">
            <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="tag text-red">The collection</p>
                <h2 className="display mt-4 text-[clamp(2.4rem,5vw,4.5rem)]">
                  {ARCHETYPES.length} archetypes.
                  <br />
                  Which one are you?
                </h2>
              </div>
              <p className="max-w-sm text-fg-2">
                {withArt.length} revealed. {sealed} still sealed until launch. Rarity isn&apos;t assigned: your on-chain history decides which one you get.
              </p>
            </Reveal>
            <div className="mt-12">
              <Collection items={collection} ready={[...ART_READY]} />
            </div>
          </div>
        </section>

        {/* ---------- JURY PASS ---------- */}
        <section id="jury" className="scroll-mt-20 border-t border-edge bg-bg-2">
          <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-28 sm:px-8 lg:grid-cols-2">
            <div>
              <Reveal>
                <p className="tag text-red">
                  {BRAND.passSupply} seats · {BRAND.passPriceEth} ETH · {BRAND.chain}
                </p>
                <h2 className="display mt-4 text-[clamp(2.2rem,4vw,3.6rem)]">
                  Stop getting judged.
                  <br />
                  Start judging.
                </h2>
                <p className="mt-6 max-w-lg text-[17px] text-fg-2">The {BRAND.passName} is a membership for people who read wallets for a living. It unlocks the tools we built to judge everyone else.</p>
              </Reveal>
              <div className="mt-10 grid gap-3 sm:grid-cols-2">
                {PERKS.map((p, i) => (
                  <Reveal key={p.title} delay={i * 0.05}>
                    <div className="h-full rounded-2xl border border-edge bg-bg p-5">
                      <p className="font-semibold">{p.title}</p>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-fg-2">{p.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={0.1} className="mx-auto w-full max-w-[520px]">
              <Tilt max={12} className="rounded-[20px]">
                <JuryPassCard />
              </Tilt>
              <div className="mt-10">
                <WaitlistForm />
                <p className="mt-3 text-[12px] text-fg-3">Access to tools and community. Not an investment. No promise of returns.</p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- ROADMAP ---------- */}
        <section className="mx-auto max-w-7xl px-5 py-28 sm:px-8">
          <Reveal>
            <p className="tag text-red">Roadmap</p>
            <h2 className="display mt-4 text-[clamp(2.4rem,5vw,4.5rem)]">What&apos;s next.</h2>
          </Reveal>
          <div className="mt-12 grid gap-3 md:grid-cols-5">
            {ROADMAP.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.05}>
                <div className={`h-full rounded-2xl border p-5 ${i === 0 ? "border-red/60 bg-red/10" : "border-edge bg-bg-2"}`}>
                  <p className={`tag ${i === 0 ? "text-red" : "text-fg-3"}`}>{r.when}</p>
                  <p className="mt-6 text-lg font-semibold">{r.title}</p>
                  <p className="mt-1.5 text-[14px] text-fg-2">{r.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="mx-auto max-w-4xl scroll-mt-20 px-5 pb-28 sm:px-8">
          <h2 className="display text-[clamp(2rem,4vw,3.5rem)]">FAQ</h2>
          <div className="mt-8 divide-y divide-edge border-y border-edge">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium">
                  {f.q}
                  <span className="text-2xl text-fg-3 transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-3xl leading-relaxed text-fg-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- FINAL CTA ---------- */}
        <section className="relative overflow-hidden border-t border-edge">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_100%,rgba(255,61,46,0.18),transparent_70%)]" />
          <div className="relative mx-auto max-w-4xl px-5 py-28 text-center sm:px-8">
            <h2 className="display text-[clamp(2.6rem,6vw,5.5rem)]">
              What does your
              <br />
              wallet say about you?
            </h2>
            <div className="mx-auto mt-10 max-w-xl text-left">
              <WalletForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
