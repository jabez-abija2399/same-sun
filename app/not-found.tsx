"use client";
import { useLang } from "@/components/Shell";
export default function Missing() { const { t } = useLang(); return <div className="stack narrow"><h1 className="h2">{t.missing}</h1><p>{t.missingSub}</p><div className="row"><a className="btn" href="/">{t.own}</a></div></div>; }
