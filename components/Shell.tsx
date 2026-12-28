"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/time"; import { words } from "@/lib/words";
const C = createContext<Lang>("en"); export const useLang = () => { const lang = useContext(C); return { lang, t: words[lang] }; };
export default function Shell({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("en");
  useEffect(() => { let s: string | null = null; try { s = localStorage.getItem("lang"); } catch {} const l = s ?? (navigator.language.startsWith("am") ? "am" : "en"); set(l === "am" ? "am" : "en"); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const flip = () => { const n = lang === "en" ? "am" : "en"; set(n); try { localStorage.setItem("lang", n); } catch {} };
  return <C.Provider value={lang}><header><a href="/" className="mark"><i aria-hidden />Same Sun</a><button className="quiet" onClick={flip} lang={lang === "en" ? "am" : "en"}>{words[lang].lang}</button></header><main>{children}</main></C.Provider>;
}
