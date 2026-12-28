import PlanView from "@/components/PlanView"; import Missing from "@/components/Missing"; import { readPlan } from "@/lib/store"; import { validId } from "@/lib/http";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ as?: string }> }) {
  const { id } = await params, plan = validId(id) ? await readPlan(id) : null;
  return plan ? <PlanView first={plan} asGuest={(await searchParams).as === "guest"} /> : <Missing />;
}
