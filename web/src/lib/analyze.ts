import { ARCHETYPES, ARCHETYPE_BY_ID, type Archetype } from "./archetypes";
import { fetchChain, type ChainData } from "./chain";
import { writeOpinion } from "./llm";
import type { ChainKey, Verdict, WalletStats } from "./types";
import { hashString, shortAddr } from "./hash";

export { isAddress, shortAddr, hashString } from "./hash";

const STABLES = new Set([
  "USDC", "USDT", "DAI", "USDBC", "USDE", "PYUSD", "FDUSD", "TUSD", "LUSD", "GHO", "CRVUSD", "FRAX", "USDS", "EURC", "USDC.E", "SUSDE",
]);
const HOUR = 3600;
const DAY = 86400;

// ---------- deterministic randomness ----------
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// ---------- stats from real chain data ----------
export function computeStats(address: string, data: ChainData[], partial: boolean): WalletStats {
  const me = address.toLowerCase();
  const now = Date.now() / 1000;

  const allTx = data.flatMap((d) => d.txs.map((t) => ({ ...t, chain: d.chain })));
  const outgoing = allTx.filter((t) => t.from?.toLowerCase() === me);
  const myHashes = new Set(outgoing.map((t) => t.hash));

  const timestamps = allTx.map((t) => Number(t.timeStamp)).filter(Boolean);
  const firsts = data.map((d) => d.firstTx).filter(Boolean).map((t) => Number(t!.timeStamp));
  const firstTs = Math.min(...(firsts.length ? firsts : timestamps.length ? timestamps : [now]));
  const lastTs = timestamps.length ? Math.max(...timestamps) : now;

  let gasWei = BigInt(0);
  let failed = 0;
  let night = 0;
  let weekend = 0;
  let deployed = 0;
  const days = new Set<string>();
  for (const t of outgoing) {
    try {
      gasWei += BigInt(t.gasUsed || "0") * BigInt(t.gasPrice || "0") + BigInt(t.L1FeesPaid || "0");
    } catch {}
    if (t.isError === "1") failed++;
    const d = new Date(Number(t.timeStamp) * 1000);
    if (d.getUTCHours() < 5) night++;
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6) weekend++;
    days.add(d.toISOString().slice(0, 10));
    if (!t.to && t.contractAddress) deployed++;
  }

  // token behaviour
  const tokenTxs = data.flatMap((d) => d.tokenTxs.map((t) => ({ ...t, chain: d.chain })));
  type TokenAgg = { firstIn?: number; firstOutAfterIn?: number; out: number; in: number; touchedByMe: boolean; symbol: string };
  const tokens = new Map<string, TokenAgg>();
  let stable = 0;
  for (const t of [...tokenTxs].sort((a, b) => Number(a.timeStamp) - Number(b.timeStamp))) {
    const key = `${t.chain}:${t.contractAddress.toLowerCase()}`;
    const agg = tokens.get(key) ?? { out: 0, in: 0, touchedByMe: false, symbol: t.tokenSymbol };
    const ts = Number(t.timeStamp);
    if (t.to?.toLowerCase() === me) {
      agg.in++;
      agg.firstIn ??= ts;
    }
    if (t.from?.toLowerCase() === me) {
      agg.out++;
      if (agg.firstIn !== undefined && agg.firstOutAfterIn === undefined) agg.firstOutAfterIn = ts;
    }
    if (myHashes.has(t.hash)) agg.touchedByMe = true;
    if (STABLES.has((t.tokenSymbol || "").toUpperCase())) stable++;
    tokens.set(key, agg);
  }
  let spam = 0;
  let quickFlips = 0;
  const holds: number[] = [];
  for (const agg of tokens.values()) {
    const isSpam = agg.out === 0 && !agg.touchedByMe;
    if (isSpam) {
      spam++;
      continue;
    }
    if (agg.firstIn === undefined) continue;
    const end = agg.firstOutAfterIn ?? now;
    const holdH = (end - agg.firstIn) / HOUR;
    holds.push(holdH);
    if (agg.firstOutAfterIn !== undefined && holdH < 24) quickFlips++;
  }

  const baseActivity = data.filter((d) => d.chain === "base").reduce((n, d) => n + d.txs.length + d.tokenTxs.length, 0);
  const totalActivity = data.reduce((n, d) => n + d.txs.length + d.tokenTxs.length, 0);
  const balanceWei = data.reduce((n, d) => n + d.balanceWei, BigInt(0));

  return {
    address,
    chainsActive: data.filter((d) => d.txs.length + d.tokenTxs.length > 0).map((d) => d.chain),
    txCount: allTx.length,
    outgoingTx: outgoing.length,
    walletAgeDays: Math.max(0, (now - firstTs) / DAY),
    daysSinceLastTx: Math.max(0, (now - lastTs) / DAY),
    activeDays: days.size,
    gasSpentEth: Number(gasWei) / 1e18,
    failedTxRate: outgoing.length ? failed / outgoing.length : 0,
    distinctTokens: tokens.size - spam,
    tokenTransfers: tokenTxs.length,
    stableShare: tokenTxs.length ? stable / tokenTxs.length : 0,
    spamTokens: spam,
    medianHoldHours: median(holds),
    quickFlips,
    nftTransfers: data.reduce((n, d) => n + d.nftTxCount, 0),
    contractsDeployed: deployed,
    nightShare: outgoing.length ? night / outgoing.length : 0,
    weekendShare: outgoing.length ? weekend / outgoing.length : 0,
    baseShare: totalActivity ? baseActivity / totalActivity : 0,
    balanceEth: Number(balanceWei) / 1e18,
    sampleData: false,
    partial,
  };
}

// ---------- simulated stats (when every data source is down) ----------
export function simulateStats(address: string): WalletStats {
  const r = rng(hashString(address.toLowerCase()));
  const out = Math.floor(r() ** 2 * 900);
  return {
    address,
    chainsActive: r() > 0.4 ? ["ethereum", "base"] : ["ethereum"],
    txCount: out + Math.floor(r() * 300),
    outgoingTx: out,
    walletAgeDays: 20 + r() * 2400,
    daysSinceLastTx: r() ** 3 * 600,
    activeDays: Math.floor(out * (0.2 + r() * 0.5)),
    gasSpentEth: r() ** 2 * 4,
    failedTxRate: r() ** 3 * 0.2,
    distinctTokens: Math.floor(r() ** 2 * 140),
    tokenTransfers: Math.floor(r() * 1200),
    stableShare: r() ** 2,
    spamTokens: Math.floor(r() ** 2 * 80),
    medianHoldHours: 2 + r() ** 2 * 24 * 200,
    quickFlips: Math.floor(r() ** 2 * 40),
    nftTransfers: Math.floor(r() ** 3 * 120),
    contractsDeployed: r() > 0.92 ? Math.ceil(r() * 6) : 0,
    nightShare: r() * 0.5,
    weekendShare: r() * 0.5,
    baseShare: r(),
    balanceEth: r() ** 4 * 60,
    sampleData: true,
    partial: false,
  };
}

// ---------- classification ----------
export function rankArchetypes(s: WalletStats): { a: Archetype; score: number }[] {
  return ARCHETYPES.map((a) => ({ a, score: a.score(s) })).sort((x, y) => y.score - x.score);
}

const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

function genericCharges(s: WalletStats, now: Date): { text: string; weight: number; id: string }[] {
  const c: { text: string; weight: number; id: string }[] = [];
  if (s.gasSpentEth > 0.3)
    c.push({ id: "gas-aristocrat", weight: s.gasSpentEth / 2, text: `${fmt(s.gasSpentEth, 3)} ETH donated to validators in gas. Charitable, if unintentionally so.` });
  if (s.spamTokens > 10)
    c.push({ id: "unwilling-collector", weight: s.spamTokens / 40, text: `In possession of ${fmt(s.spamTokens)} tokens of unknown origin. The defendant claims they were "gifts".` });
  if (s.failedTxRate > 0.05 && s.outgoingTx > 10)
    c.push({ id: "fat-finger-martyr", weight: s.failedTxRate * 8, text: `${fmt(s.failedTxRate * 100, 1)}% transaction failure rate. Persistence is admirable. Reading error messages is also admirable.` });
  if (s.nightShare > 0.25 && s.outgoingTx > 10)
    c.push({ id: "three-am-oracle", weight: s.nightShare * 2, text: `${fmt(s.nightShare * 100)}% of signatures applied after midnight UTC. The Court notes poor sleep hygiene and worse entries.` });
  if (s.weekendShare > 0.4 && s.outgoingTx > 10)
    c.push({ id: "weekend", weight: s.weekendShare, text: `${fmt(s.weekendShare * 100)}% of activity on weekends. Treats the blockchain as a hobby, which explains the results.` });
  if (s.balanceEth < 0.01 && s.txCount > 20)
    c.push({ id: "broke", weight: 0.9, text: `Current balance: ${fmt(s.balanceEth, 4)} ETH. The Court will not be ordering damages.` });
  if (s.quickFlips > 8)
    c.push({ id: "serial-flipper", weight: s.quickFlips / 20, text: `${fmt(s.quickFlips)} positions abandoned inside 24 hours. A pattern of emotional unavailability.` });
  if (s.distinctTokens > 40)
    c.push({ id: "exit-liquidity-philanthropist", weight: s.distinctTokens / 80, text: `${fmt(s.distinctTokens)} different tokens traded. The defendant has never met a ticker they didn't like.` });
  if (s.walletAgeDays > 365 * 4)
    c.push({ id: "old-money", weight: 0.6, text: `Active since ${new Date(now.getTime() - s.walletAgeDays * 86400000).getUTCFullYear()}. Old enough to know better.` });
  return c.sort((a, b) => b.weight - a.weight);
}

function caseNumber(address: string, date: Date) {
  return `No. ${String(hashString(address.toLowerCase()) % 10000).padStart(4, "0")}/${date.getUTCFullYear()}`;
}

export function buildVerdict(s: WalletStats, now = new Date()): Omit<Verdict, "opinion"> & { opinionFallback: string } {
  const ranked = rankArchetypes(s);
  const empty = s.txCount === 0 && !s.sampleData;
  const top = empty ? ARCHETYPE_BY_ID["tourist"] : ranked[0].a;
  const runner = (empty ? ranked[1] : ranked.find((r) => r.a.id !== top.id))!.a;

  let charges: string[];
  if (empty) {
    charges = [
      "No transactions found on Ethereum or Base. The defendant is either extremely careful or entirely imaginary.",
      "Bold of you to submit a wallet with no history to a court that judges history.",
    ];
  } else {
    const own = top.charges(s);
    const extra = genericCharges(s, now)
      .filter((g) => g.id !== top.id)
      .map((g) => g.text);
    charges = [...own.slice(0, 1), ...extra.slice(0, 2), ...own.slice(1)].slice(0, 3);
  }

  const evidence = [
    { label: "Transactions", value: fmt(s.txCount) },
    { label: "Wallet age", value: s.walletAgeDays > 365 ? `${fmt(s.walletAgeDays / 365, 1)} yrs` : `${fmt(s.walletAgeDays)} days` },
    { label: "Gas burned", value: `${fmt(s.gasSpentEth, 3)} ETH` },
    { label: "Tokens traded", value: fmt(s.distinctTokens) },
    { label: "Median hold", value: s.medianHoldHours === null ? "n/a" : s.medianHoldHours > 48 ? `${fmt(s.medianHoldHours / 24)} days` : `${fmt(s.medianHoldHours, 1)} hrs` },
    { label: "Failed tx", value: `${fmt(s.failedTxRate * 100, 1)}%` },
  ];

  const severity = Math.max(
    1,
    Math.min(10, Math.round(3 + genericCharges(s, now).reduce((n, g) => n + Math.min(g.weight, 1.5), 0) * 1.6)),
  );

  const age = s.walletAgeDays > 365 ? `${fmt(s.walletAgeDays / 365, 1)} years` : `${fmt(s.walletAgeDays)} days`;
  const opinionFallback = empty
    ? "The Court convened, reviewed the evidence, and found there was none. The defendant is released on their own recognisance, with instructions to make at least one decision before returning."
    : `Having reviewed ${fmt(s.txCount)} transactions across ${age}, the Court finds the defendant to be ${top.name.replace(/^The /, "the ")}. ${top.tagline} The bench also notes strong secondary tendencies toward ${runner.name.replace(/^The /, "the ")}, which the defence did not contest.`;

  return {
    address: s.address,
    short: shortAddr(s.address),
    caseNo: caseNumber(s.address, now),
    archetypeId: top.id,
    runnerUpId: runner.id,
    charges,
    evidence,
    sentence: top.sentence,
    redeemingQuality: top.redeeming,
    severity,
    stats: s,
    generatedAt: now.toISOString(),
    opinionFallback,
  };
}

// ---------- orchestration + cache ----------
type CacheEntry = { at: number; v: Verdict };
const g = globalThis as unknown as { __verdictCache?: Map<string, CacheEntry> };
const cache = (g.__verdictCache ??= new Map());
const TTL = 6 * 60 * 60 * 1000;
/** Simulated or partial verdicts are only kept briefly, so the real record replaces them soon. */
const DEGRADED_TTL = 2 * 60 * 1000;

export async function getVerdict(address: string): Promise<Verdict> {
  const key = address.toLowerCase();
  const hit = cache.get(key);
  const ttl = hit && (hit.v.stats.sampleData || hit.v.stats.partial) ? DEGRADED_TTL : TTL;
  if (hit && Date.now() - hit.at < ttl) return hit.v;

  const chains: ChainKey[] = ["ethereum", "base"];
  const settled = await Promise.allSettled(chains.map((c) => fetchChain(c, address)));
  const ok = settled.filter((r): r is PromiseFulfilledResult<ChainData> => r.status === "fulfilled").map((r) => r.value);

  const stats = ok.length ? computeStats(address, ok, ok.length < chains.length) : simulateStats(address);
  const { opinionFallback, ...rest } = buildVerdict(stats);
  const archetype = ARCHETYPE_BY_ID[rest.archetypeId];
  const opinion = (await writeOpinion({ verdict: rest, archetype }).catch(() => null)) ?? opinionFallback;

  const v: Verdict = { ...rest, opinion };
  cache.set(key, { at: Date.now(), v });
  if (cache.size > 800) cache.delete(cache.keys().next().value!);
  return v;
}
