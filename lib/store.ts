import "server-only";
export type Readback = { guest: string; meansAt: string; agreed: boolean; tries: number };
export type Plan = { id: string; title: string; said: string; host: string; clock: "ethiopian" | "international"; startsAt: string; readbacks: Readback[] };
export class StoreError extends Error {}

let pool: import("pg").Pool | undefined;
async function call(fn: "read_plan" | "make_plan" | "read_back", args: Record<string, unknown>): Promise<Plan | null> {
  if (process.env.AMPLIFY_BACKEND_URL) {
    // Signed with the environment's own role, so there is no database secret to leak.
    const { createClient } = await import("@aws-amplifygen3/backend-client-js");
    const { fromNodeProviderChain } = await import("@aws-sdk/credential-providers");
    const db = createClient(process.env.AMPLIFY_BACKEND_URL, { awsCredentialsProvider: fromNodeProviderChain() });
    const { data, error } = await db.rpc(fn, args);
    if (error) throw new StoreError(error.message);
    return data as Plan | null;
  }
  if (!process.env.DATABASE_URL) throw new StoreError("no_database");
  const { Pool } = await import("pg");
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
  const keys = Object.keys(args);
  try {
    const r = await pool.query(`select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as v`, Object.values(args));
    return r.rows[0].v;
  } catch (e) { throw new StoreError((e as Error).message); }
}
export const readPlan = (id: string) => call("read_plan", { p_id: id });
export const makePlan = (p: Omit<Plan, "readbacks">) =>
  call("make_plan", { p_id: p.id, p_title: p.title, p_said: p.said, p_host: p.host, p_clock: p.clock, p_starts_at: p.startsAt });
export const readBack = (id: string, guest: string, meansAt: string) =>
  call("read_back", { p_id: id, p_guest: guest, p_means_at: meansAt });
