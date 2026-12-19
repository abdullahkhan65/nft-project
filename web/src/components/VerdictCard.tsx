import type { Archetype } from "@/lib/archetypes";
import { CharacterArt } from "./CharacterArt";
import { Stamp } from "./motion";

/** Only plain fields, so cards can be passed to client components. */
export type CardArchetype = Pick<Archetype, "id" | "no" | "name" | "tagline" | "rarity">;

export const plainArchetype = ({ id, no, name, tagline, rarity }: Archetype): CardArchetype => ({ id, no, name, tagline, rarity });

export interface CardData {
  archetype: CardArchetype;
  caseNo: string;
  short: string;
  charges: string[];
  evidence: { label: string; value: string }[];
  sentence: string;
  severity: number;
}

export function RarityPill({ rarity }: { rarity: string }) {
  const legendary = rarity === "Legendary";
  return (
    <span className={`tag rounded-full px-2.5 py-1 text-[10px] backdrop-blur ${legendary ? "bg-red text-white" : "bg-black/55 text-white"}`}>{rarity}</span>
  );
}

/** The ruling, as a trading card: art first, then the case. */
export function VerdictCard({ data, compact = false, hideEvidence = false, stamp = true }: { data: CardData; compact?: boolean; hideEvidence?: boolean; stamp?: boolean }) {
  const { archetype: a } = data;
  return (
    <article className="relative h-full w-full overflow-hidden rounded-[22px] border border-edge bg-bg-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
      <div className="relative aspect-square">
        <CharacterArt id={a.id} name={a.name} no={a.no} eager={!compact} />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="tag rounded-full bg-black/55 px-2.5 py-1 text-[10px] text-white backdrop-blur">Art. {a.no}</span>
          <RarityPill rarity={a.rarity} />
        </div>
        {stamp && (
          <div className="absolute right-4 bottom-4">
            <Stamp className="bg-black/30 px-3 py-1 text-2xl backdrop-blur-[2px]">Guilty</Stamp>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6">
        <p className="tag text-fg-3">
          {data.caseNo} · {data.short}
        </p>
        <h3 className={`display mt-2 !leading-[1.02] ${compact ? "text-[22px]" : "text-[28px] sm:text-[32px]"}`}>{a.name}</h3>
        <p className="mt-2 text-[14px] text-fg-2">{a.tagline}</p>

        {!compact && data.charges.length > 0 && (
          <ol className="mt-5 space-y-2.5 border-t border-edge pt-5 text-[14px] leading-relaxed text-fg/90">
            {data.charges.map((c, i) => (
              <li key={i} className="flex gap-3">
                <span className="tag mt-[3px] text-red">0{i + 1}</span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
        )}

        {!compact && !hideEvidence && data.evidence.length > 0 && (
          <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-edge bg-edge">
            {data.evidence.map((e) => (
              <div key={e.label} className="bg-bg-2 px-3 py-2.5">
                <dt className="tag text-[9px] text-fg-3">{e.label}</dt>
                <dd className="mt-1 text-[15px] font-semibold">{e.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {!compact && (
          <div className="mt-5 flex items-end justify-between gap-4 border-t border-edge pt-4">
            <div>
              <p className="tag text-[10px] text-fg-3">Sentence</p>
              <p className="mt-1 text-[14px] text-fg/90">{data.sentence}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="tag text-[10px] text-fg-3">Savagery</p>
              <div className="mt-1.5 flex gap-[3px]" aria-label={`${data.severity} out of 10`}>
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className={`h-3 w-1.5 rounded-[1px] ${i < data.severity ? "bg-red" : "bg-fg/15"}`} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
