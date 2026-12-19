import { buildVerdict, simulateStats } from "./analyze";
import { ARCHETYPES, ARCHETYPE_BY_ID } from "./archetypes";
import { type CardData, plainArchetype } from "@/components/VerdictCard";
import { hashString, shortAddr } from "./hash";

const FIXED_DATE = new Date("2026-12-01T00:00:00Z");

const fakeAddr = (i: number) => {
  let hex = "";
  let h = hashString(`verdict-sample-${i}`);
  while (hex.length < 40) {
    h = hashString(hex + h);
    hex += h.toString(16).padStart(8, "0");
  }
  return `0x${hex.slice(0, 40)}`;
};

/** Example verdicts built from simulated stats, used for the hero and the marquee. */
export function sampleCards(count = 8, only?: Set<string>): CardData[] {
  const out: CardData[] = [];
  const seen = new Set<string>();
  for (let i = 0; out.length < count && i < 3000; i++) {
    const addr = fakeAddr(i);
    const v = buildVerdict(simulateStats(addr), FIXED_DATE);
    if (seen.has(v.archetypeId) || (only && !only.has(v.archetypeId))) continue;
    seen.add(v.archetypeId);
    out.push({
      archetype: plainArchetype(ARCHETYPE_BY_ID[v.archetypeId]),
      caseNo: v.caseNo,
      short: v.short,
      charges: v.charges,
      evidence: v.evidence,
      sentence: v.sentence,
      severity: v.severity,
    });
  }
  return out;
}

/** One compact card per archetype for the gallery. */
export function galleryCards(): CardData[] {
  return ARCHETYPES.map((a, i) => {
    const addr = fakeAddr(1000 + i);
    return {
      archetype: plainArchetype(a),
      caseNo: `No. ${String(hashString(addr) % 10000).padStart(4, "0")}/2026`,
      short: shortAddr(addr),
      charges: [],
      evidence: [],
      sentence: a.sentence,
      severity: 3 + (hashString(a.id) % 8),
    };
  });
}
