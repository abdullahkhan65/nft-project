import { ARCHETYPES } from "@/lib/archetypes";
import { artSrc } from "@/lib/art";
import { BRAND } from "@/lib/brand";
import { sigilSvg } from "@/lib/sigil";

/** ERC-1155 metadata for VerdictCards. Token id N = ARCHETYPES[N - 1]. */
export async function GET(_req: Request, ctx: RouteContext<"/api/metadata/card/[id]">) {
  const { id } = await ctx.params;
  const n = Number(id);
  const a = Number.isInteger(n) ? ARCHETYPES[n - 1] : undefined;
  if (!a) return Response.json({ error: "Unknown token" }, { status: 404 });

  const art = artSrc(a.id);
  const image = art ? `${BRAND.url}${art}` : `data:image/svg+xml;base64,${Buffer.from(sigilSvg(a.id, a.hue)).toString("base64")}`;
  return Response.json(
    {
      name: `${a.name} · ${BRAND.name}`,
      description: `${a.tagline}\n\nSentence: "${a.sentence}"\n\n${BRAND.tagline} Get your own verdict at ${BRAND.url}`,
      image,
      external_url: BRAND.url,
      attributes: [
        { trait_type: "Article", value: a.no },
        { trait_type: "Rarity", value: a.rarity },
      ],
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
