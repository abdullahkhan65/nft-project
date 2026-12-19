import { BRAND } from "@/lib/brand";
import { sigilSvg } from "@/lib/sigil";

/** ERC-721 metadata for the Jury Pass. Replace the image with the final AI art when ready (public/art/jury-pass.webp). */
export async function GET(_req: Request, ctx: RouteContext<"/api/metadata/pass/[id]">) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1 || n > BRAND.passSupply) return Response.json({ error: "Unknown token" }, { status: 404 });
  return Response.json(
    {
      name: `${BRAND.passName} № ${String(n).padStart(3, "0")}`,
      description: `A seat on the ${BRAND.name} Jury: access to the Court's private chambers and Pro tools. Membership, not an investment.`,
      image: `data:image/svg+xml;base64,${Buffer.from(sigilSvg("jury-pass")).toString("base64")}`,
      external_url: BRAND.url,
      attributes: [{ trait_type: "Seat", value: n, display_type: "number" }],
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
