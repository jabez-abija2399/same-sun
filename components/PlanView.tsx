"use client";
import { useEffect, useState } from "react"; import type { Plan } from "@/lib/store";
import { addis, dateText, instant, missBy } from "@/lib/time"; import Dial from "./Dial"; import When from "./When"; import { useLang } from "./Shell";
export default function PlanView({ first, asGuest }: { first: Plan; asGuest: boolean }) {
  const [plan, setPlan] = useState(first), [host, setHost] = useState<boolean | null>(null), id = plan.id;
  useEffect(() => { let h = false; try { h = !asGuest && localStorage.getItem("host:" + id) === "1"; } catch {} setHost(h); }, [id, asGuest]);
  useEffect(() => {
    if (!host) return;
    const k = setInterval(async () => { if (document.hidden) return; try { const r = await fetch(`/api/plans/${id}`); if (r.ok) setPlan(await r.json()); } catch {} }, 4000);
    return () => clearInterval(k);
  }, [host, id]);
  return host === null ? <div className="wait" /> : host ? <Host plan={plan} /> : <Guest plan={plan} onPlan={setPlan} />;
}
function useGap() { const { t } = useLang(); return (m: number) => { const a = Math.abs(m), s = a % 60 ? (a < 60 ? t.mins(a) : `${t.hrs(Math.floor(a / 60))} ${t.mins(a % 60)}`) : t.hrs(a / 60); return m > 0 ? t.late(s) : t.early(s); }; }
function Host({ plan }: { plan: Plan }) {
  const { lang, t } = useLang(), [copied, setCopied] = useState(false), [link, setLink] = useState("");
  useEffect(() => setLink(`${location.origin}/c/${plan.id}`), [plan.id]);
  const msg = t.msg(plan.host, plan.title, plan.said), q = encodeURIComponent;
  const copy = async () => { try { await navigator.clipboard.writeText(`${msg}\n${link}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} };
  return <div className="two"><div className="stack">
    <h1 className="h2">{t.ready}</h1><p>{t.readySub}</p>
    <blockquote>{msg}<br /><span className="link">{link}</span></blockquote>
    <div className="row"><button className="go" onClick={copy}>{copied ? t.copied : t.copy}</button>
      <a className="btn" href={`https://t.me/share/url?url=${q(link)}&text=${q(msg)}`} target="_blank" rel="noreferrer">{t.telegram}</a><a className="btn" href={`https://wa.me/?text=${q(msg + "\n" + link)}`} target="_blank" rel="noreferrer">{t.whatsapp}</a></div>
    <ul className="backs" aria-live="polite">{plan.readbacks.map(r => <li key={r.guest} className={r.agreed ? "ok" : "no"}><b>{r.guest}</b> {r.agreed ? t.agreed : t.off}{r.agreed && r.tries > 1 ? ` ${t.tries(r.tries)}` : ""}</li>)}{!plan.readbacks.length && <li>{t.waiting}</li>}</ul>
    <a href={`/c/${plan.id}?as=guest`} target="_blank">{t.other}</a>
  </div><div className="stack"><Dial value={addis(new Date(plan.startsAt)).minutes} numbers lang={lang} label="" /><h2>{plan.title}</h2><When iso={plan.startsAt} /></div></div>;
}
function Guest({ plan, onPlan }: { plan: Plan; onPlan: (p: Plan) => void }) {
  const { lang, t } = useLang(), gap = useGap(), a = addis(new Date(plan.startsAt));
  const [name, setName] = useState(""), [min, setMin] = useState<number | null>(null), [ans, setAns] = useState<{ at: string; ok: boolean } | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const [tz, setTz] = useState(""); useEffect(() => setTz(Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  const check = async () => {
    setErr(""); if (min === null) return setErr(t.errSun); if (!name.trim()) return setErr(t.errName);
    setBusy(true); const at = instant(a.date, min).toISOString();
    try {
      const r = await fetch(`/api/plans/${plan.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ guest: name, meansAt: at }) });
      if (!r.ok) setErr(r.status === 409 ? t.errFull : t.errNet); else { const p: Plan = await r.json(); onPlan(p); setAns({ at, ok: Math.abs(missBy(p.startsAt, at)) <= 15 }); }
    } catch { setErr(t.errNet); } setBusy(false);
  };
  const ics = () => {
    const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, ""), s = new Date(plan.startsAt), esc = (x: string) => x.replace(/([\\;,])/g, "\\$1");
    const b = new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Same Sun//EN", "BEGIN:VEVENT", `UID:${plan.id}@same-sun`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(new Date(+s + 3600_000))}`, `SUMMARY:${esc(plan.title)}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n")], { type: "text/calendar" });
    const l = document.createElement("a"); l.href = URL.createObjectURL(b); l.download = "plan.ics"; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000);
  };
  const s = new Date(plan.startsAt), away = tz && s.toLocaleString("en", { timeZone: tz }) !== s.toLocaleString("en", { timeZone: "Africa/Addis_Ababa" });
  return <div className="two"><div className="stack">
    {!ans ? <><h1 className="h2">{t.guestH(plan.host)}</h1><p className="said">{plan.said ? `“${plan.said}”` : plan.title}</p><p><b>{plan.said ? plan.title : ""}</b> {dateText(a.date, "international", lang)}<br />{dateText(a.date, "ethiopian", lang)}</p><p>{t.guestSub}</p></>
      : <div aria-live="polite" className="stack"><h1 className={"h2 " + (ans.ok ? "good" : "bad")}>{ans.ok ? t.yes : gap(missBy(plan.startsAt, ans.at))}</h1>
        {!ans.ok && <p>{t.means(plan.host)}</p>}<When iso={plan.startsAt} />
        {away && <p className="cap">{t.here}: <b>{s.toLocaleString(lang === "am" ? "am-ET-u-ca-gregory" : "en-GB", { timeZone: tz, weekday: "short", hour: "numeric", minute: "2-digit", hour12: true })}</b> ({tz})</p>}
        {ans.ok ? <div className="row"><button className="go" onClick={ics}>{t.cal}</button><a className="btn" href="/">{t.own}</a></div> : <p><b>{t.again}</b></p>}</div>}
  </div><div className="stack"><Dial value={min} onChange={ans?.ok ? undefined : m => { setErr(""); setMin(m); }} ghost={ans && !ans.ok ? a.minutes : undefined} lang={lang} label={t.drag} />{!ans?.ok && <p className="cap">{t.drag}</p>}{!ans?.ok && <><label>{t.yourName}<input value={name} maxLength={40} onChange={e => setName(e.target.value)} autoComplete="given-name" /></label>{err && <p role="alert" className="err">{err}</p>}<div className="row"><button className="go" disabled={busy} onClick={check}>{busy ? t.checking : t.check}</button></div></>}</div></div>;
}
