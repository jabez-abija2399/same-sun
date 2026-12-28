"use client";
import { useRef } from "react";
import { ethiopianText, intl, type Lang } from "@/lib/time"; import { words } from "@/lib/words";
const STOPS: [number, string, string][] = [
  [0, "#0d1736", "#1a2a55"], [300, "#1b2a5a", "#5b4a7d"], [360, "#4f6fa5", "#f2a65a"], [450, "#6fb1d6", "#dcecef"], [720, "#3f9bd1", "#cfe8f1"],
  [990, "#5fa6cf", "#f3e2b8"], [1080, "#5a5f9e", "#ef8354"], [1170, "#1b2a5a", "#4a3f76"], [1440, "#0d1736", "#1a2a55"],
];
const mix = (a: string, b: string, f: number) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
export function sky(min: number) {
  const i = STOPS.findIndex(s => s[0] > min), a = STOPS[i - 1], b = STOPS[i], f = (min - a[0]) / (b[0] - a[0]);
  return [mix(a[1], b[1], f), mix(a[2], b[2], f)];
}
const R = 112, CX = 170, CY = 160;
export const at = (min: number, r = R) => { const a = (min / 1440) * 2 * Math.PI + Math.PI / 2; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
export default function Dial({ value, onChange, numbers, lang, ghost, label }: { value: number | null; onChange?: (m: number) => void; numbers?: boolean; lang: Lang; ghost?: number; label: string }) {
  const svg = useRef<SVGSVGElement>(null), held = useRef(false), v = value ?? 720, [top, low] = sky(v), [x, y] = at(v), t = words[lang];
  const night = v < 360 || v >= 1080;
  const move = (e: React.PointerEvent) => {
    const b = svg.current!.getBoundingClientRect(), k = 340 / b.width;
    const a = Math.atan2((e.clientY - b.top) * k - CY, (e.clientX - b.left) * k - CX) - Math.PI / 2;
    onChange?.((Math.round((((a / (2 * Math.PI)) * 1440 + 2880) % 1440) / 15) * 15) % 1440);
  };
  const key = (e: React.KeyboardEvent) => {
    const d = ({ ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 } as Record<string, number>)[e.key];
    if (d && onChange) { e.preventDefault(); onChange((v + d + 1440) % 1440); }
  };
  return (
    <svg ref={svg} viewBox="0 0 340 320" className={"dial" + (onChange ? " live" : "")}
      onPointerDown={onChange && (e => { held.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); })}
      onPointerMove={onChange && (e => held.current && move(e))} onPointerUp={() => (held.current = false)} onPointerCancel={() => (held.current = false)}>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient><clipPath id="r"><rect width="340" height="320" rx="20" /></clipPath></defs>
      <g clipPath="url(#r)">
        <rect width="340" height="320" fill="url(#sky)" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#fff" strokeOpacity=".55" strokeDasharray="1 7" strokeLinecap="round" strokeWidth="2.5" />
        {!night && <circle cx={x} cy={y} r="19" fill="#ffc531" stroke="#fff6d6" strokeWidth="3" />}
        <path d="M0 160 L46 142 L78 151 L128 128 L160 146 L206 134 L246 152 L292 138 L340 158 V320 H0Z" fill="#123c36" />
        <path d="M0 176 L60 160 L120 172 L190 158 L262 174 L340 162 V320 H0Z" fill="#0b2a2b" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#fff" strokeOpacity=".28" strokeDasharray="1 7" strokeLinecap="round" strokeWidth="2.5" />
        {ghost !== undefined && <circle cx={at(ghost)[0]} cy={at(ghost)[1]} r="21" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="5 5" />}
        {night && <circle cx={x} cy={y} r="17" fill="#e9eefb" stroke="#9fb0dc" strokeWidth="3" />}
        <g className="dialtext" fill="#fff">
          {numbers ? [0, 180, 360, 540, 720, 900, 1080, 1260].map(m => { const [a, b] = at(m, 137); return <text key={m} x={a} y={b + 5} textAnchor="middle">{(m / 60) % 12 || 12}</text>; }) : (<>
            <text x="58" y="120" textAnchor="middle">{t.dawn}</text><text x="170" y="22" textAnchor="middle">{t.noon}</text><text x="282" y="120" textAnchor="middle">{t.dusk}</text><text x="170" y="309" textAnchor="middle">{t.midnight}</text></>)}
        </g>
        {numbers && <text x="170" y="222" textAnchor="middle" className="big" fill="#fff">{intl(v)}</text>}
      </g>
      {onChange && <circle cx={x} cy={y} r="28" fill="transparent" tabIndex={0} role="slider" className="grip" aria-label={label} aria-valuemin={0} aria-valuemax={1439} aria-valuenow={v} aria-valuetext={`${intl(v)}, ${ethiopianText(v, lang)}`} onKeyDown={key} />}
    </svg>
  );
}
