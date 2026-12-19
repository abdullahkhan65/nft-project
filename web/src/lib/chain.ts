import type { ChainKey } from "./types";

/**
 * Free on-chain data, tried in this order per chain:
 *  1. Blockscout PRO API  (BLOCKSCOUT_API_KEY, free 100k credits/day; Ethereum on the free plan)
 *  2. Etherscan v2        (ETHERSCAN_API_KEY, free plan covers Ethereum but NOT Base)
 *  3. Alchemy             (ALCHEMY_API_KEY, free tier, covers Ethereum + Base) — used first for Base
 *  4. Public Blockscout instance, no key (tiny rate limit, last resort)
 */

export interface RawTx {
  hash: string;
  from: string;
  to: string;
  timeStamp: string;
  gasUsed: string;
  gasPrice: string;
  isError: string;
  contractAddress: string;
  value: string;
  L1FeesPaid?: string;
}

export interface RawTokenTx {
  hash: string;
  from: string;
  to: string;
  timeStamp: string;
  contractAddress: string;
  tokenSymbol: string;
}

export interface ChainData {
  chain: ChainKey;
  txs: RawTx[];
  firstTx: RawTx | null;
  tokenTxs: RawTokenTx[];
  nftTxCount: number;
  balanceWei: bigint;
}

const BLOCKSCOUT: Record<ChainKey, string> = {
  ethereum: "https://eth.blockscout.com/api",
  base: "https://base.blockscout.com/api",
};
const CHAIN_ID: Record<ChainKey, number> = { ethereum: 1, base: 8453 };

const UA = "Mozilla/5.0 (compatible; VerdictBot/0.1)";

// Polite per-host queue: free public APIs rate-limit bursts (HTTP 429).
const MAX_CONCURRENT = 2;
const SPACING_MS = 220;
const hosts = new Map<string, { active: number; last: number; queue: (() => void)[] }>();

async function withSlot<T>(url: string, fn: () => Promise<T>): Promise<T> {
  const host = new URL(url).host;
  const h = hosts.get(host) ?? { active: 0, last: 0, queue: [] };
  hosts.set(host, h);
  if (h.active >= MAX_CONCURRENT) await new Promise<void>((r) => h.queue.push(r));
  h.active++;
  const wait = h.last + SPACING_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  h.last = Date.now();
  try {
    return await fn();
  } finally {
    h.active--;
    h.queue.shift()?.();
  }
}

class RateLimited extends Error {}

async function getJson(url: string, timeoutMs = 12000): Promise<unknown> {
  return withSlot(url, () => getJsonNow(url, timeoutMs));
}

async function getJsonNow(url: string, timeoutMs: number): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: ctrl.signal });
    if (res.status === 429) throw new RateLimited("HTTP 429");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (text.startsWith("<")) throw new Error("Non-JSON (rate limited or bot check)");
    return JSON.parse(text);
  } finally {
    clearTimeout(t);
  }
}

type ApiResult<T> = { status?: string; message?: string; result: T };

async function call<T>(chain: ChainKey, params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  const attempts: string[] = [];
  const bs = process.env.BLOCKSCOUT_API_KEY;
  const es = process.env.ETHERSCAN_API_KEY;
  // Free plans of both keyed explorers exclude Base, so only use them for Ethereum.
  if (bs && chain === "ethereum") attempts.push(`https://api.blockscout.com/v2/api?chain_id=${CHAIN_ID[chain]}&${qs}&apikey=${bs}`);
  if (es && chain === "ethereum") attempts.push(`https://api.etherscan.io/v2/api?chainid=${CHAIN_ID[chain]}&${qs}&apikey=${es}`);
  attempts.push(`${BLOCKSCOUT[chain]}?${qs}`);

  let lastErr: unknown;
  for (const url of attempts) {
    for (let i = 0; i < 2; i++) {
      try {
        const json = (await getJson(url)) as ApiResult<T>;
        // "No transactions found" comes back as status 0 with an empty array.
        if (Array.isArray(json.result) || typeof json.result === "string") return json.result;
        throw new Error(json.message ?? "Unexpected response");
      } catch (e) {
        lastErr = e;
        // A 429 on these free tiers usually lasts minutes: move on to the next provider immediately.
        if (e instanceof RateLimited) break;
        await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Fetch failed");
}

const asArray = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

export async function fetchChain(chain: ChainKey, address: string): Promise<ChainData> {
  const preferAlchemy = !!process.env.ALCHEMY_API_KEY && (chain === "base" || (!process.env.BLOCKSCOUT_API_KEY && !process.env.ETHERSCAN_API_KEY));
  if (preferAlchemy) {
    try {
      return await fetchAlchemy(chain, address);
    } catch {
      /* fall through to explorers */
    }
  }
  return fetchExplorer(chain, address);
}

async function fetchExplorer(chain: ChainKey, address: string): Promise<ChainData> {
  const base = { module: "account", address };
  const LIMIT = 1000;
  const [txs, tokenTxs, nfts, balance] = await Promise.all([
    call<RawTx[]>(chain, { ...base, action: "txlist", sort: "desc", page: "1", offset: String(LIMIT) }),
    call<RawTokenTx[]>(chain, { ...base, action: "tokentx", sort: "desc", page: "1", offset: String(LIMIT) }),
    call<unknown[]>(chain, { ...base, action: "tokennfttx", sort: "desc", page: "1", offset: "300" }).catch(() => []),
    call<string>(chain, { ...base, action: "balance" }).catch(() => "0"),
  ]);
  // Only ask for the very first tx when history is longer than one page.
  const recent = asArray<RawTx>(txs);
  const first =
    recent.length >= LIMIT
      ? await call<RawTx[]>(chain, { ...base, action: "txlist", sort: "asc", page: "1", offset: "1" }).catch(() => [])
      : recent.slice(-1);
  let balanceWei = BigInt(0);
  try {
    balanceWei = BigInt(typeof balance === "string" ? balance : "0");
  } catch {}
  return {
    chain,
    txs: asArray<RawTx>(txs),
    firstTx: asArray<RawTx>(first)[0] ?? null,
    tokenTxs: asArray<RawTokenTx>(tokenTxs),
    nftTxCount: asArray(nfts).length,
    balanceWei,
  };
}

// ---------------- Alchemy adapter ----------------
const ALCHEMY_NET: Record<ChainKey, string> = { ethereum: "eth-mainnet", base: "base-mainnet" };

interface AlchemyTransfer {
  hash: string;
  from: string;
  to: string | null;
  asset: string | null;
  category: "external" | "erc20" | "erc721" | "erc1155" | "internal" | "specialnft";
  rawContract: { address: string | null };
  metadata?: { blockTimestamp?: string };
}

async function alchemyRpc<T>(chain: ChainKey, method: string, params: unknown[]): Promise<T> {
  const url = `https://${ALCHEMY_NET[chain]}.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: 1, jsonrpc: "2.0", method, params }),
    });
    const json = (await res.json()) as { result?: T; error?: { message: string } };
    if (json.error || json.result === undefined) throw new Error(json.error?.message ?? `HTTP ${res.status}`);
    return json.result;
  } finally {
    clearTimeout(t);
  }
}

async function fetchAlchemy(chain: ChainKey, address: string): Promise<ChainData> {
  const common = {
    fromBlock: "0x0",
    toBlock: "latest",
    category: ["external", "erc20", "erc721", "erc1155"],
    withMetadata: true,
    excludeZeroValue: false,
    maxCount: "0x3e8",
    order: "desc",
  };
  const [outRes, inRes, balanceHex] = await Promise.all([
    alchemyRpc<{ transfers: AlchemyTransfer[] }>(chain, "alchemy_getAssetTransfers", [{ ...common, fromAddress: address }]),
    alchemyRpc<{ transfers: AlchemyTransfer[] }>(chain, "alchemy_getAssetTransfers", [{ ...common, toAddress: address }]),
    alchemyRpc<string>(chain, "eth_getBalance", [address, "latest"]).catch(() => "0x0"),
  ]);
  const all = [...outRes.transfers, ...inRes.transfers];
  const ts = (t: AlchemyTransfer) => String(Math.floor(new Date(t.metadata?.blockTimestamp ?? 0).getTime() / 1000));

  const seen = new Set<string>();
  const txs: RawTx[] = [];
  const tokenTxs: RawTokenTx[] = [];
  let nftTxCount = 0;
  for (const t of all) {
    if (t.category === "erc721" || t.category === "erc1155") nftTxCount++;
    if (t.category === "erc20") {
      tokenTxs.push({ hash: t.hash, from: t.from, to: t.to ?? "", timeStamp: ts(t), contractAddress: t.rawContract.address ?? "", tokenSymbol: t.asset ?? "" });
    }
    // Every distinct hash is one transaction; gas/failure data is not available from this endpoint.
    if (!seen.has(t.hash)) {
      seen.add(t.hash);
      txs.push({ hash: t.hash, from: t.from, to: t.to ?? "", timeStamp: ts(t), gasUsed: "0", gasPrice: "0", isError: "0", contractAddress: "", value: "0" });
    }
  }
  txs.sort((a, b) => Number(b.timeStamp) - Number(a.timeStamp));
  let balanceWei = BigInt(0);
  try {
    balanceWei = BigInt(balanceHex);
  } catch {}
  return { chain, txs, firstTx: txs[txs.length - 1] ?? null, tokenTxs, nftTxCount, balanceWei };
}
