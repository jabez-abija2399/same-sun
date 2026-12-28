// All wall-clock reasoning happens in Addis Ababa (UTC+3, no daylight saving).
const EAT = 3 * 3600_000, DAY = 86400_000;
export type Reading = { clock: "ethiopian" | "international"; minutes: number };
export type Lang = "en" | "am";

/** Minutes after midnight for Ethiopian hour h (1-12), counted from dawn or from dusk. */
export const fromEthiopian = (h: number, m: number, night: boolean) =>
  (((h % 12) * 60 + m) + (night ? 18 : 6) * 60) % 1440;

export function toEthiopian(min: number) {
  const s = (min - 360 + 1440) % 1440, night = s >= 720;
  return { h: Math.floor((s % 720) / 60) || 12, m: s % 60, night };
}

const inPart: Record<string, (h: number) => boolean> = {
  morning: h => h < 12,
  afternoon: h => h >= 12 && h < 18,
  evening: h => h >= 17,
  night: h => h >= 18 || h < 6,
  tewat: h => h >= 6 && h < 12,
  keseat: h => h >= 12 && h < 18,
  mishit: h => h >= 18,
  lelit: h => h >= 21 || h < 6,
};
const WORDS: [RegExp, string][] = [
  [/ከሰዓት|ከሰአት|ከቀኑ/, "keseat"], [/ጠዋ|ጥዋ/, "tewat"], [/ምሽ|ማታ/, "mishit"], [/ሌሊ/, "lelit"],
  [/\bafternoon\b/i, "afternoon"], [/\bmorning\b/i, "morning"], [/\bevening\b/i, "evening"], [/\b(night|tonight)\b/i, "night"],
];

/** Every moment of the day a phrase such as "3 in the morning" could honestly mean. */
export function readings(text: string): Reading[] {
  const t = text.replace(/[፩-፱]/g, c => String(c.charCodeAt(0) - 0x1368));
  const m =
    /(?<![\d:])(\d{1,2})[:.](\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/i.exec(t) ||
    /(?<![\d:])(\d{1,2})()\s*(am|pm|a\.m\.|p\.m\.)(?![a-z])/i.exec(t) ||
    /(?<![\d:])(\d{1,2})()()\s*(?:o.?clock|ሰዓት|ሰአት)/i.exec(t) ||
    /\bat\s+(\d{1,2})()()(?!\d)/i.exec(t) ||
    /^\s*(\d{1,2})()()\s*$/.exec(t);
  if (!m) return [];
  const h = +m[1], half = /ተኩል|\bhalf\b/i.test(t) && !m[2];
  const min = m[2] ? +m[2] : half ? 30 : 0;
  if (h > 23 || min > 59) return [];
  const ap = m[3]?.[0]?.toLowerCase();
  if (ap) return h < 1 || h > 12 ? [] : [{ clock: "international", minutes: ((h % 12) + (ap === "p" ? 12 : 0)) * 60 + min }];
  if (h > 12 || h === 0) return [{ clock: "international", minutes: h * 60 + min }];
  const all: Reading[] = [
    { clock: "ethiopian", minutes: fromEthiopian(h, min, false) },
    { clock: "international", minutes: (h % 12 + 12) * 60 + min },
    { clock: "international", minutes: (h % 12) * 60 + min },
    { clock: "ethiopian", minutes: fromEthiopian(h, min, true) },
  ];
  const part = WORDS.find(([r]) => r.test(t))?.[1];
  let out = part ? all.filter(r => inPart[part](Math.floor(r.minutes / 60))) : all;
  if (/ethiopian|habesha|local time/i.test(t)) out = out.filter(r => r.clock === "ethiopian");
  if (/international|ferenji|western/i.test(t)) out = out.filter(r => r.clock === "international");
  return out;
}

export const intl = (min: number) =>
  `${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, "0")} ${min < 720 ? "AM" : "PM"}`;

export function ethiopianText(min: number, lang: Lang) {
  const e = toEthiopian(min), t = `${e.h}:${String(e.m).padStart(2, "0")}`, hr = Math.floor(min / 60);
  if (lang === "am") {
    const p = hr >= 6 && hr < 12 ? "ከጠዋቱ" : hr >= 12 && hr < 18 ? "ከቀኑ" : hr >= 18 && hr < 23 ? "ከምሽቱ" : "ከሌሊቱ";
    return `${p} ${t} ሰዓት`;
  }
  return `${t} ${e.night ? "at night" : "in the day"}`;
}

/** ISO date + minutes in Addis Ababa -> the instant. */
export const instant = (date: string, min: number) => new Date(Date.parse(date + "T00:00:00Z") + min * 60_000 - EAT);
export function addis(d: Date) {
  const l = d.getTime() + EAT;
  return { date: new Date(l).toISOString().slice(0, 10), minutes: Math.floor((((l % DAY) + DAY) % DAY) / 60_000) };
}

export const MONTHS = {
  en: ["Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit", "Miyazya", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"],
  am: ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"],
};
export function ethiopianDate(iso: string) {
  const r = Date.parse(iso + "T00:00:00Z") / DAY + 2440588 - 1723856; // days since 1 Meskerem, year 0 cycle
  const c = ((r % 1461) + 1461) % 1461, n = (c % 365) + 365 * Math.floor(c / 1460);
  return { year: 4 * Math.floor(r / 1461) + Math.floor(c / 365) - Math.floor(c / 1460), month: Math.floor(n / 30) + 1, day: (n % 30) + 1 };
}
export function dateText(iso: string, clock: Reading["clock"], lang: Lang) {
  const d = new Date(iso + "T00:00:00Z");
  const loc = lang === "am" ? "am-ET" : "en-GB";
  const wd = d.toLocaleDateString(loc, { weekday: "long", timeZone: "UTC" });
  if (clock === "international") return `${wd}, ${d.toLocaleDateString(loc + "-u-ca-gregory", { day: "numeric", month: "long", timeZone: "UTC" })}`;
  const e = ethiopianDate(iso);
  return `${wd}, ${MONTHS[lang][e.month - 1]} ${e.day}`;
}

/** How far a read-back lands from the plan, in minutes: positive means late. */
export const missBy = (plan: string, answer: string) => Math.round((Date.parse(answer) - Date.parse(plan)) / 60_000);
