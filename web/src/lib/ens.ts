import { isAddress } from "./hash";

/** Free public resolvers, tried in order. Each returns JSON with an `address` field. */
const RESOLVERS = [(name: string) => `https://api.ensideas.com/ens/resolve/${name}`, (name: string) => `https://api.ensdata.net/${name}`];

async function tryResolver(url: string): Promise<string | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { accept: "application/json" } });
    if (!res.ok || !res.headers.get("content-type")?.includes("json")) return null;
    const json = (await res.json()) as { address?: string | null };
    return json.address && isAddress(json.address) ? json.address.toLowerCase() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Resolve "name.eth" to an address via free public resolvers. Returns null if it can't be resolved. */
export async function resolveTarget(input: string): Promise<{ address: string; ens: string | null } | null> {
  const v = decodeURIComponent(input).trim().toLowerCase();
  if (isAddress(v)) return { address: v, ens: null };
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.eth$/.test(v)) return null;
  for (const r of RESOLVERS) {
    const address = await tryResolver(r(encodeURIComponent(v)));
    if (address) return { address, ens: v };
  }
  return null;
}
