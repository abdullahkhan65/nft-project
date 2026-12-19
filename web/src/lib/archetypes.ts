import type { WalletStats } from "./types";

export type Rarity = "Common" | "Uncommon" | "Rare" | "Legendary";

export interface Archetype {
  id: string;
  no: string; // roman numeral, used as "Article" number
  name: string;
  tagline: string;
  rarity: Rarity;
  sentence: string;
  redeeming: string;
  /** colour accent for the sigil (all variants of champagne gold / metal) */
  hue: string;
  /** Higher = better match. Return 0 when clearly not this archetype. */
  score: (s: WalletStats) => number;
  /** Archetype-specific charges. Generic stat-based charges are added in analyze.ts */
  charges: (s: WalletStats) => string[];
}

const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const fmt = (n: number, d = 0) =>
  n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

export const ARCHETYPES: Archetype[] = [
  {
    id: "diamond-hand-monk",
    no: "I",
    name: "The Diamond Hand Monk",
    tagline: "Took a vow of silence. And of never selling.",
    rarity: "Rare",
    hue: "#d9c08a",
    sentence: "Eternal holding, with a view of every top from the inside.",
    redeeming: "Has never once panic-sold. Has also never once sold.",
    score: (s) =>
      s.medianHoldHours === null
        ? 0
        : clamp(s.medianHoldHours / (24 * 120)) * 0.8 + clamp(1 - s.outgoingTx / 200) * 0.4,
    charges: (s) => [
      `Median hold time of ${fmt((s.medianHoldHours ?? 0) / 24)} days. The Court suspects the defendant forgot the seed phrase.`,
      "Witnessed three bull runs. Took profit on none of them.",
    ],
  },
  {
    id: "exit-liquidity-philanthropist",
    no: "II",
    name: "The Exit-Liquidity Philanthropist",
    tagline: "Every launch deserves a generous early supporter.",
    rarity: "Common",
    hue: "#c9a46a",
    sentence: "Lifetime honorary membership of every team's treasury.",
    redeeming: "Single-handedly funds the developer community.",
    score: (s) => clamp(s.distinctTokens / 80) * 0.6 + clamp(s.quickFlips / 30) * 0.2 + clamp(1 - s.stableShare) * 0.2,
    charges: (s) => [
      `Touched ${fmt(s.distinctTokens)} different tokens. Diversification, or a cry for help?`,
      "Consistently arrives at the party just as the founders are leaving it.",
    ],
  },
  {
    id: "airdrop-locust",
    no: "III",
    name: "The Airdrop Locust",
    tagline: "Descends on every testnet. Leaves nothing behind.",
    rarity: "Common",
    hue: "#b89a5e",
    sentence: "Sybil-filtered in the next three snapshots.",
    redeeming: "Unmatched work ethic. Pointed at the wrong job.",
    score: (s) =>
      clamp(s.outgoingTx / 600) * 0.45 + clamp(s.activeDays / 200) * 0.25 + (s.chainsActive.length > 1 ? 0.2 : 0) + clamp(1 - s.balanceEth / 2) * 0.1,
    charges: (s) => [
      `${fmt(s.outgoingTx)} transactions across ${s.chainsActive.length} chain${s.chainsActive.length > 1 ? "s" : ""}, mostly to protocols the defendant could not name under oath.`,
      `Showed up on ${fmt(s.activeDays)} separate days. More consistent than most marriages.`,
    ],
  },
  {
    id: "gas-aristocrat",
    no: "IV",
    name: "The Gas Aristocrat",
    tagline: "Pays the validators' rent. Willingly.",
    rarity: "Rare",
    hue: "#e3c98f",
    sentence: "A small statue at the Ethereum Foundation. Paid for by you, obviously.",
    redeeming: "The network runs smoothly thanks to the defendant's generosity.",
    score: (s) => clamp(s.gasSpentEth / 3) * 1.1,
    charges: (s) => [
      `${fmt(s.gasSpentEth, 3)} ETH burned on gas. Validators have named a yacht after the defendant.`,
      "Never waited for a quieter block. Time is money; money, apparently, is not.",
    ],
  },
  {
    id: "three-am-oracle",
    no: "V",
    name: "The 3 A.M. Oracle",
    tagline: "Does their best work while everyone else sleeps.",
    rarity: "Uncommon",
    hue: "#a9b6c9",
    sentence: "A melatonin prescription and a hardware wallet that locks at midnight.",
    redeeming: "Always first. Occasionally right.",
    score: (s) => (s.outgoingTx < 10 ? 0 : clamp((s.nightShare - 0.18) / 0.35) * 1.05),
    charges: (s) => [
      `${fmt(s.nightShare * 100)}% of transactions signed between midnight and 5 A.M. UTC. Nothing good happens after midnight, and the chain has the receipts.`,
      "Conducts due diligence in the same hours other people dream.",
    ],
  },
  {
    id: "ghost",
    no: "VI",
    name: "The Ghost",
    tagline: "Once active. Now just haunting the mempool.",
    rarity: "Uncommon",
    hue: "#9fa3ab",
    sentence: "Declared spiritually rugged. Haunting duties to continue.",
    redeeming: "Missed every crash since leaving. Wise, or just asleep.",
    score: (s) => (s.txCount < 3 ? 0 : clamp((s.daysSinceLastTx - 120) / 400) * 1.1),
    charges: (s) => [
      `Last seen ${fmt(s.daysSinceLastTx)} days ago. Search parties have been called off.`,
      "Left the chain without a farewell transaction. The Court finds this rude.",
    ],
  },
  {
    id: "stablecoin-puritan",
    no: "VII",
    name: "The Stablecoin Puritan",
    tagline: "Came for the revolution. Stayed for the dollar.",
    rarity: "Uncommon",
    hue: "#a8c3a0",
    sentence: "Forced to watch a memecoin chart for 24 consecutive hours.",
    redeeming: "Will survive every bear market. Will enjoy none of the bull ones.",
    score: (s) => (s.tokenTransfers < 5 ? 0 : clamp((s.stableShare - 0.35) / 0.5)),
    charges: (s) => [
      `${fmt(s.stableShare * 100)}% of token activity in stablecoins. Took a decentralised casino and opened a savings account.`,
      "Risk tolerance indistinguishable from a regional bank.",
    ],
  },
  {
    id: "tourist",
    no: "VIII",
    name: "The Fresh-Wallet Tourist",
    tagline: "Just arrived. Already has opinions.",
    rarity: "Common",
    hue: "#cdb79a",
    sentence: "Mandatory reading of every rug-pull post-mortem since 2017.",
    redeeming: "Not yet ruined by the market. Cherish this.",
    score: (s) => (s.walletAgeDays < 45 ? 1 - s.walletAgeDays / 90 : 0),
    charges: (s) => [
      `Wallet age: ${fmt(s.walletAgeDays)} days. The Court has sandwiches older than this defendant.`,
      "Still believes the roadmap.",
    ],
  },
  {
    id: "serial-flipper",
    no: "IX",
    name: "The Serial Flipper",
    tagline: "Commitment issues, on-chain and immutable.",
    rarity: "Uncommon",
    hue: "#d4a373",
    sentence: "A 30-day lock-up. The withdrawal symptoms are the real punishment.",
    redeeming: "Has never once been a bag holder for long.",
    score: (s) =>
      s.medianHoldHours === null ? 0 : clamp((48 - s.medianHoldHours) / 48) * 0.6 + clamp(s.quickFlips / 25) * 0.5,
    charges: (s) => [
      `${fmt(s.quickFlips)} tokens sold within 24 hours of arrival. The Court is unsure the defendant knew what they bought.`,
      `Median relationship with a token: ${fmt(s.medianHoldHours ?? 0, 1)} hours.`,
    ],
  },
  {
    id: "jpeg-sommelier",
    no: "X",
    name: "The JPEG Sommelier",
    tagline: "Notes of hype, with a long, illiquid finish.",
    rarity: "Rare",
    hue: "#c7a2c9",
    sentence: "Custodial rights to one (1) right-click-saved monkey.",
    redeeming: "Genuinely supports artists. Accidentally.",
    score: (s) => clamp(s.nftTransfers / 60) * 0.9 + clamp(s.nftTransfers / Math.max(1, s.tokenTransfers)) * 0.3,
    charges: (s) => [
      `${fmt(s.nftTransfers)} NFT transfers on record. Floor prices were consulted. Floor prices did not respond.`,
      "Describes pixel art as 'a cultural moment' with a straight face.",
    ],
  },
  {
    id: "fat-finger-martyr",
    no: "XI",
    name: "The Fat-Finger Martyr",
    tagline: "Fails transactions with conviction.",
    rarity: "Uncommon",
    hue: "#c98a7a",
    sentence: "Read-only wallet access until slippage settings are understood.",
    redeeming: "Never gives up. Even when the chain begs them to.",
    score: (s) => (s.outgoingTx < 15 ? 0 : clamp((s.failedTxRate - 0.04) / 0.12)),
    charges: (s) => [
      `${fmt(s.failedTxRate * 100, 1)}% of transactions failed, yet still paid for in full. Gas paid, nothing received.`,
      "Has funded validators for the privilege of being told 'no'.",
    ],
  },
  {
    id: "base-native",
    no: "XII",
    name: "The Base Native",
    tagline: "Moved to the suburbs. Brags about the low gas.",
    rarity: "Common",
    hue: "#8fa9d6",
    sentence: "Ten years of explaining what an L2 is at family dinners.",
    redeeming: "Onchain summer never ended for this one.",
    score: (s) => (s.chainsActive.includes("base") ? clamp((s.baseShare - 0.6) / 0.35) * 0.9 : 0),
    charges: (s) => [
      `${fmt(s.baseShare * 100)}% of activity on Base. Hasn't paid mainnet gas since the last halving.`,
      "Refers to Ethereum mainnet as 'the old city'.",
    ],
  },
  {
    id: "old-money",
    no: "XIII",
    name: "Old Money",
    tagline: "Was here before it was cool. Will remind you.",
    rarity: "Legendary",
    hue: "#f0d9a0",
    sentence: "Life membership of the 'I bought at $8' support group.",
    redeeming: "Survived 2018. Survived 2022. Will survive you.",
    score: (s) => clamp((s.walletAgeDays - 365 * 3) / (365 * 4)) * 0.8 + clamp(s.balanceEth / 10) * 0.3,
    charges: (s) => [
      `Wallet age: ${fmt(s.walletAgeDays / 365, 1)} years. The defendant has seen things.`,
      "Opens every sentence with 'back in my day, gas was 3 gwei'.",
    ],
  },
  {
    id: "whale-in-a-bathrobe",
    no: "XIV",
    name: "The Whale in a Bathrobe",
    tagline: "Moves markets. Rarely moves from the couch.",
    rarity: "Legendary",
    hue: "#9cc4c4",
    sentence: "Must attend one (1) Discord AMA. In person, somehow.",
    redeeming: "Liquidity provider to the emotional wellbeing of the entire market.",
    score: (s) => clamp(s.balanceEth / 50) * 0.8 + clamp(1 - s.outgoingTx / 300) * 0.3,
    charges: (s) => [
      `Holding ${fmt(s.balanceEth, 2)} ETH and doing remarkably little with it.`,
      "Every outgoing transaction makes three Telegram groups panic.",
    ],
  },
  {
    id: "unwilling-collector",
    no: "XV",
    name: "The Unwilling Collector",
    tagline: "Owns a museum of tokens nobody asked for.",
    rarity: "Common",
    hue: "#b7a58a",
    sentence: "Curatorial duties for the Museum of Scams, unpaid.",
    redeeming: "Has resisted every 'claim your reward' link. Probably.",
    score: (s) => clamp(s.spamTokens / 40) * 0.95,
    charges: (s) => [
      `${fmt(s.spamTokens)} unsolicited tokens received. Scammers consider the defendant a loyal customer.`,
      "Wallet resembles a junk drawer with a block explorer.",
    ],
  },
  {
    id: "contract-whisperer",
    no: "XVI",
    name: "The Contract Whisperer",
    tagline: "Doesn't trade the market. Deploys it.",
    rarity: "Legendary",
    hue: "#d6d6d6",
    sentence: "An audit. A real one. By someone you have never met.",
    redeeming: "One of the few people here who actually builds things.",
    score: (s) => (s.contractsDeployed > 0 ? 0.55 + clamp(s.contractsDeployed / 10) * 0.6 : 0),
    charges: (s) => [
      `${fmt(s.contractsDeployed)} contract${s.contractsDeployed === 1 ? "" : "s"} deployed. The Court has not read the code, and suspects nobody has.`,
      "Says 'it's just a quick fix' before deploying to mainnet.",
    ],
  },
];

export const ARCHETYPE_BY_ID = Object.fromEntries(ARCHETYPES.map((a) => [a.id, a])) as Record<string, Archetype>;
