// Single source of truth for naming. Rename the project here.
export const BRAND = {
  name: "VERDICT",
  tagline: "The chain has reached a verdict.",
  description:
    "Submit any wallet. Our tribunal reads every transaction and delivers a verdict: a savage, beautifully made archetype card you can share or mint on Base.",
  passName: "Jury Pass",
  passSupply: 777,
  passPriceEth: "0.0077",
  cardPriceUsd: "~$2",
  chain: "Base",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  x: "https://x.com/",
  telegram: "https://t.me/",
  disclaimer:
    "Entertainment and analytics only. Not financial advice. Verdicts are generated from public on-chain data and are meant to be funny, not factual judgments of character.",
} as const;
