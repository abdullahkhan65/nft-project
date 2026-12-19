/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getVerdict } from "@/lib/analyze";
import { ARCHETYPE_BY_ID } from "@/lib/archetypes";
import { BRAND } from "@/lib/brand";
import { resolveTarget } from "@/lib/ens";
import { artSrc } from "@/lib/art";
import { sigilDataUri } from "@/lib/sigil";

const fontDir = path.join(process.cwd(), "src/assets/fonts");
const artDir = path.join(process.cwd(), "src/assets/og-art");
type Font = { name: string; data: Buffer; weight: 400 | 700; style: "normal" };
let fonts: Promise<Font[]> | null = null;
const font = (file: string, name: string) => readFile(path.join(fontDir, file)).then((data): Font => ({ name, data, weight: 400, style: "normal" }));
const loadFonts = () => (fonts ??= Promise.all([font("ArchivoBlack-Regular.ttf", "Display"), font("JetBrainsMono-Regular.ttf", "Mono")]));

/** The character art as a JPEG data URI (Satori can't decode webp), or null if none yet. */
async function artDataUri(id: string): Promise<string | null> {
  if (!artSrc(id)) return null;
  try {
    const jpg = await readFile(path.join(artDir, `${id}.jpg`));
    return `data:image/jpeg;base64,${jpg.toString("base64")}`;
  } catch {
    return null;
  }
}

const BG = "#09090a";
const FG = "#f3f0ea";
const FG2 = "#b9b5ad";
const FG3 = "#7c7972";
const RED = "#ff3d2e";

export async function GET(_req: Request, ctx: RouteContext<"/api/card/[address]">) {
  const { address } = await ctx.params;
  const target = await resolveTarget(address);
  if (!target) return new Response("Unknown defendant", { status: 404 });

  const [v, f] = await Promise.all([getVerdict(target.address), loadFonts()]);
  const art = await artDataUri(v.archetypeId);
  const a = ARCHETYPE_BY_ID[v.archetypeId];
  const defendant = target.ens ?? v.short;
  const charge = v.charges[0] ?? a.tagline;
  const host = BRAND.url.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: BG, color: FG, fontFamily: "Mono", position: "relative" }}>
        {/* art */}
        <div style={{ width: 630, height: 630, display: "flex", position: "relative", background: "#151517" }}>
          {art ? (
            <img src={art} width={630} height={630} style={{ objectFit: "cover" }} />
          ) : (
            <img src={sigilDataUri(a.id, FG)} width={420} height={420} style={{ margin: "auto", opacity: 0.5 }} />
          )}
          <div style={{ position: "absolute", left: 28, top: 28, display: "flex", fontSize: 18, background: "rgba(0,0,0,0.6)", padding: "6px 14px", borderRadius: 999 }}>{`ART. ${a.no}`}</div>
          <div style={{ position: "absolute", right: 28, top: 28, display: "flex", fontSize: 18, background: a.rarity === "Legendary" ? RED : "rgba(0,0,0,0.6)", padding: "6px 14px", borderRadius: 999 }}>{a.rarity.toUpperCase()}</div>
          <div style={{ position: "absolute", right: 30, bottom: 34, display: "flex", transform: "rotate(-12deg)", border: `4px solid ${RED}`, borderRadius: 10, padding: "4px 18px", fontFamily: "Display", fontSize: 48, color: RED, background: "rgba(0,0,0,0.35)" }}>GUILTY</div>
        </div>

        {/* text */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "48px 50px 40px 48px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 18, color: FG3 }}>
            <div style={{ width: 10, height: 10, borderRadius: 99, background: RED, marginRight: 10, display: "flex" }} />
            {`VERDICT · ${defendant}`}
          </div>
          <div style={{ display: "flex", fontFamily: "Display", fontSize: a.name.length > 24 ? 46 : 56, lineHeight: 1, marginTop: 34, textTransform: "uppercase" }}>{a.name}</div>
          <div style={{ display: "flex", fontSize: 22, lineHeight: 1.35, color: FG2, marginTop: 18 }}>{a.tagline}</div>
          <div style={{ display: "flex", fontSize: 19, lineHeight: 1.45, color: FG, marginTop: 30, borderLeft: `3px solid ${RED}`, paddingLeft: 16 }}>
            {charge.length > 130 ? `${charge.slice(0, 127)}…` : charge}
          </div>
          <div style={{ flex: 1, display: "flex" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, color: FG3 }}>
            <span>{host.toUpperCase()}</span>
            <div style={{ display: "flex", alignItems: "center" }}>
              <span style={{ marginRight: 10 }}>SAVAGERY</span>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} style={{ display: "flex", width: 8, height: 18, marginLeft: 3, borderRadius: 2, background: i < v.severity ? RED : "rgba(243,240,234,0.15)" }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: f, headers: { "Cache-Control": "public, max-age=3600, s-maxage=21600" } },
  );
}
