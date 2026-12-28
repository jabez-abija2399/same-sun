import { readBack, readPlan } from "@/lib/store"; import { bad, body, failed, text, validId, when } from "@/lib/http";
type P = { params: Promise<{ id: string }> };
export async function GET(_: Request, { params }: P) {
  const { id } = await params; if (!validId(id)) return bad("missing", 404);
  try { const p = await readPlan(id); return p ? Response.json(p, { headers: { "cache-control": "no-store" } }) : bad("missing", 404); } catch (e) { return failed(e); }
}
export async function POST(req: Request, { params }: P) {
  const { id } = await params; if (!validId(id)) return bad("missing", 404);
  const b = await body(req); const guest = text(b?.guest, 40), at = when(b?.meansAt);
  if (!guest || !at) return bad("fields");
  try { const p = await readBack(id, guest, at); return p ? Response.json(p) : bad("missing", 404); } catch (e) { return failed(e); }
}
