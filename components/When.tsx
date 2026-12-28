"use client";
import { addis, dateText, ethiopianText, intl } from "@/lib/time"; import { useLang } from "./Shell";
export default function When({ iso }: { iso: string }) {
  const { lang, t } = useLang(), a = addis(new Date(iso));
  return <dl className="when">
    <div><dt>{t.eth}</dt><dd>{ethiopianText(a.minutes, lang)}<small>{dateText(a.date, "ethiopian", lang)}</small></dd></div>
    <div><dt>{t.int}</dt><dd>{intl(a.minutes)}<small>{dateText(a.date, "international", lang)}</small></dd></div>
  </dl>;
}
