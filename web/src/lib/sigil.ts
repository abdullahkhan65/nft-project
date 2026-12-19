import { hashString } from "./hash";

/**
 * Deterministic alchemical "seal" for each archetype. Pure string output so it can be used
 * in React (as <img src=data:>), in OG images (Satori) and in on-chain metadata.
 */
export function sigilSvg(seedKey: string, color = "#d8bb7f"): string {
  const h = hashString(seedKey);
  const r = (n: number) => (h >>> n) & 0xff;
  const n = 3 + (h % 6); // polygon sides 3..8
  const rot = (r(3) / 255) * Math.PI * 2;
  const step = n > 4 ? 2 + (r(5) % Math.max(1, Math.floor(n / 2) - 1)) : 1;
  const innerR = 9 + (r(7) % 9);
  const dots = 3 + (r(11) % 9);
  const crescent = r(13) % 3 === 0;
  const rays = r(17) % 2 === 0;

  const P = (rad: number, a: number) => [50 + rad * Math.cos(a), 50 + rad * Math.sin(a)] as const;
  const f = (x: number) => x.toFixed(2);
  const verts = Array.from({ length: n }, (_, i) => P(33, rot + (i * 2 * Math.PI) / n));

  const parts: string[] = [];
  // rings + ticks
  parts.push(`<circle cx="50" cy="50" r="47" fill="none" stroke="${color}" stroke-width=".7"/>`);
  parts.push(`<circle cx="50" cy="50" r="44.5" fill="none" stroke="${color}" stroke-width=".3" opacity=".7"/>`);
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36;
    const [x1, y1] = P(44.5, a);
    const [x2, y2] = P(i % 6 === 0 ? 41.5 : 43.3, a);
    parts.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width="${i % 6 === 0 ? 0.5 : 0.25}"/>`);
  }
  // polygon
  parts.push(`<polygon points="${verts.map(([x, y]) => `${f(x)},${f(y)}`).join(" ")}" fill="none" stroke="${color}" stroke-width=".6"/>`);
  // star chords
  if (n > 4) {
    const pts: string[] = [];
    for (let i = 0; i <= n; i++) {
      const [x, y] = verts[(i * step) % n];
      pts.push(`${f(x)},${f(y)}`);
    }
    parts.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width=".35" opacity=".8"/>`);
  }
  // rays
  if (rays) {
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i * Math.PI) / n;
      const [x1, y1] = P(innerR + 2, a);
      const [x2, y2] = P(i % 2 ? 26 : 30, a);
      parts.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${color}" stroke-width=".3" opacity=".75"/>`);
    }
  }
  // vertex nodes
  for (const [x, y] of verts) parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="1.25" fill="${color}"/>`);
  // orbit dots
  for (let i = 0; i < dots; i++) {
    const [x, y] = P(38.5, rot / 2 + (i * 2 * Math.PI) / dots);
    parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r=".7" fill="${color}" opacity=".85"/>`);
  }
  // core
  parts.push(`<circle cx="50" cy="50" r="${innerR}" fill="none" stroke="${color}" stroke-width=".55"/>`);
  if (crescent) {
    // crescent centred in the core: outer arc r=0.6R, inner arc r=0.45R, horns at x = 50 + 0.15R
    const R = innerR, hx = f(50 + R * 0.15), hy = R * 0.45;
    parts.push(`<path d="M ${hx} ${f(50 - hy)} A ${f(R * 0.6)} ${f(R * 0.6)} 0 1 0 ${hx} ${f(50 + hy)} A ${f(R * 0.45)} ${f(R * 0.45)} 0 1 1 ${hx} ${f(50 - hy)} Z" fill="${color}" opacity=".9"/>`);
  } else {
    const d = innerR * 0.55;
    parts.push(`<polygon points="50,${f(50 - d)} ${f(50 + d * 0.6)},50 50,${f(50 + d)} ${f(50 - d * 0.6)},50" fill="${color}"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${parts.join("")}</svg>`;
}

export const sigilDataUri = (seedKey: string, color?: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(sigilSvg(seedKey, color))}`;
