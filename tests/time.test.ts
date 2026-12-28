import test from "node:test"; import assert from "node:assert/strict";
import { readings, toEthiopian, fromEthiopian, ethiopianDate, instant, addis } from "../lib/time.ts";
const mins = (s: string) => readings(s).map(r => r.minutes / 60).sort((a, b) => a - b);
test("bare hour has four honest readings", () => assert.deepEqual(mins("Meet at 3 o'clock"), [3, 9, 15, 21]));
test("'3 in the morning' stays ambiguous", () => assert.deepEqual(mins("3 o'clock in the morning"), [3, 9]));
test("Amharic part of day settles it", () => { assert.deepEqual(readings("ነገ ከጠዋቱ 3 ሰዓት"), [{ clock: "ethiopian", minutes: 540 }]); });
test("Amharic evening and night", () => { assert.deepEqual(mins("ከምሽቱ 2 ሰዓት"), [20]); assert.deepEqual(mins("ከቀኑ 8 ሰዓት"), [14]); });
test("am/pm and 24h are international", () => { assert.deepEqual(mins("3:30 pm"), [15.5]); assert.deepEqual(mins("15:00"), [15]); assert.deepEqual(mins("12 am"), [0]); });
test("dates and prices are not times", () => { assert.deepEqual(mins("bring 300 birr"), []); assert.deepEqual(mins("room 12"), []); assert.deepEqual(mins("25:00"), []); });
test("half past", () => assert.deepEqual(mins("ከጠዋቱ 3 ሰዓት ተኩል"), [9.5]));
test("twelve", () => assert.deepEqual(mins("12 o'clock"), [0, 6, 12, 18]));
test("round trip for every minute", () => { for (let m = 0; m < 1440; m++) { const e = toEthiopian(m); assert.equal(fromEthiopian(e.h, e.m, e.night), m); } });
test("calendar agrees with the platform's Ethiopic calendar, 1950-2080", () => {
  const f = new Intl.DateTimeFormat("en-u-ca-ethiopic", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
  for (let t = Date.UTC(1950, 0, 1); t < Date.UTC(2080, 0, 1); t += 86400000) {
    const p = Object.fromEntries(f.formatToParts(t).map(x => [x.type, x.value]));
    const iso = new Date(t).toISOString().slice(0, 10);
    assert.deepEqual(ethiopianDate(iso), { year: +(p.year ?? p.relatedYear), month: +p.month, day: +p.day }, iso);
  }
});
test("instants", () => { const i = instant("2027-01-07", 60); assert.equal(i.toISOString(), "2027-01-06T22:00:00.000Z"); assert.deepEqual(addis(i), { date: "2027-01-07", minutes: 60 }); });
