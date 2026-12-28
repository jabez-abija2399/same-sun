import { StoreError } from "./store";
export const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, max) : "");
export const when = (v: unknown) => { const t = typeof v === "string" ? Date.parse(v) : NaN; return Number.isNaN(t) ? null : new Date(t).toISOString(); };
export const validId = (id: string) => /^[A-Za-z0-9_-]{12}$/.test(id);
export const bad = (error: string, status = 400) => Response.json({ error }, { status });
export async function body(req: Request): Promise<Record<string, unknown> | null> {
  const raw = await req.text(); if (raw.length > 4000) return null;
  try { const b = JSON.parse(raw); return b && typeof b === "object" ? b : null; } catch { return null; }
}
export function failed(e: unknown) {
  const m = e instanceof StoreError ? e.message : "";
  if (m.includes("date_out_of_range")) return bad("date", 422);
  if (m.includes("plan_full")) return bad("full", 409);
  console.error("store failure", e);
  return bad("unavailable", 503);
}
