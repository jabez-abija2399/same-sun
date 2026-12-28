import { randomBytes } from "node:crypto";
import { makePlan } from "@/lib/store"; import { bad, body, failed, text, when } from "@/lib/http";
export async function POST(req: Request) {
  const b = await body(req); if (!b) return bad("body");
  const title = text(b.title, 120), host = text(b.host, 40), startsAt = when(b.startsAt);
  if (!title || !host || !startsAt || (b.clock !== "ethiopian" && b.clock !== "international")) return bad("fields");
  try {
    return Response.json(await makePlan({ id: randomBytes(9).toString("base64url"), title, said: text(b.said, 160), host, clock: b.clock, startsAt }), { status: 201 });
  } catch (e) { return failed(e); }
}
