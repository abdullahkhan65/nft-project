import { getVerdict } from "@/lib/analyze";
import { resolveTarget } from "@/lib/ens";

export async function GET(_req: Request, ctx: RouteContext<"/api/verdict/[address]">) {
  const { address } = await ctx.params;
  const target = await resolveTarget(address);
  if (!target) return Response.json({ error: "Invalid address or ENS name" }, { status: 400 });
  const v = await getVerdict(target.address);
  return Response.json({ ...v, ens: target.ens }, { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600" } });
}
