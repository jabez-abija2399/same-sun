"use client";
import { useEffect, useMemo, useState } from "react"; import { useRouter } from "next/navigation";
import { addis, ethiopianText, instant, intl, readings, type Reading } from "@/lib/time"; import Dial from "./Dial"; import { useLang } from "./Shell";
export default function Maker() {
  const { lang, t } = useLang(), router = useRouter();
  const [title, setTitle] = useState(""), [said, setSaid] = useState(""), [host, setHost] = useState(""), [date, setDate] = useState("");
  const [min, setMin] = useState<number | null>(null), [clock, setClock] = useState<Reading["clock"]>("international"), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const found = useMemo(() => readings(said), [said]);
  useEffect(() => { setDate(addis(new Date(Date.now() + 86400_000)).date); try { setHost(localStorage.getItem("name") ?? ""); } catch {} }, []);
  const pick = (r: Reading) => { setMin(r.minutes); setClock(r.clock); };
  const say = (s: string) => { setErr(""); setSaid(s); const r = readings(s); if (r.length === 1) pick(r[0]); else setMin(null); };
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (!title.trim() || !host.trim() || !date) return setErr(t.errFields);
    if (min === null) return setErr(t.errSun);
    setBusy(true);
    try {
      const r = await fetch("/api/plans", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title, said, host, clock, startsAt: instant(date, min).toISOString() }) });
      if (!r.ok) { setErr(r.status === 422 ? t.errDate : t.errNet); return setBusy(false); }
      const p = await r.json(); try { localStorage.setItem("name", host.trim()); localStorage.setItem("host:" + p.id, "1"); } catch {}
      router.push(`/c/${p.id}`);
    } catch { setErr(t.errNet); setBusy(false); }
  };
  return <>
    <section className="intro"><h1>{t.h1}</h1><p>{t.sub}</p></section>
    <form onSubmit={send} className="two" noValidate>
      <div className="stack">
        <label>{t.said}<input value={said} maxLength={160} onChange={e => say(e.target.value)} placeholder={t.saidPh} className="say" autoComplete="off" /></label>
        {said && <fieldset><legend>{found.length ? t.could(found.length) : t.none}</legend>
          {found.map(r => <button type="button" key={r.clock + r.minutes} className="choice" aria-pressed={min === r.minutes && clock === r.clock} onClick={() => pick(r)}>
            <b>{r.clock === "ethiopian" ? ethiopianText(r.minutes, lang) : intl(r.minutes)}</b><span>{r.clock === "ethiopian" ? `${t.eth}, ${intl(r.minutes)}` : t.int}</span></button>)}</fieldset>}
        <label>{t.title}<input value={title} maxLength={120} onChange={e => setTitle(e.target.value)} placeholder={t.titlePh} /></label>
        <div className="pair"><label>{t.date}<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label><label>{t.host}<input value={host} maxLength={40} autoComplete="given-name" onChange={e => setHost(e.target.value)} /></label></div>
        {err && <p role="alert" className="err">{err}</p>}
        <div className="row"><button className="go" disabled={busy}>{busy ? t.making : t.make}</button><button type="button" className="quiet" onClick={() => { setTitle(t.titlePh); say(t.saidPh); setHost(host || (lang === "am" ? "ሄለን" : "Helen")); }}>{t.example}</button></div>
      </div>
      <div className="stack"><Dial value={min} onChange={m => { setErr(""); setMin(m); }} numbers lang={lang} label={t.drag} />
        <p className="cap">{min === null ? t.drag : <><b>{ethiopianText(min, lang)}</b> {t.eth}</>}</p></div>
    </form></>;
}
