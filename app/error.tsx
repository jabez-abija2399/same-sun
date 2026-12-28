"use client";
import { useLang } from "@/components/Shell";
export default function ErrorPage({ reset }: { reset: () => void }) { const { t } = useLang(); return <div className="stack narrow"><h1 className="h2">{t.errNet}</h1><div className="row"><button className="go" onClick={reset}>↻</button></div></div>; }
