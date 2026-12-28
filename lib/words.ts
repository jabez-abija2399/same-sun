import type { Lang } from "./time";
const en = {
  h1: "Which three o’clock?", sub: "In Ethiopia the clock starts at dawn, so 3 o’clock is 9 in the morning. Elsewhere it isn’t. Send a time both of you will read as the same moment.",
  title: "What is it?", titlePh: "Airport pickup", said: "Write the time the way you’d say it", saidPh: "3 o’clock in the morning", date: "Date in Addis Ababa", host: "Your name",
  could: (n: number) => (n === 1 ? "That can only mean one time:" : `That could mean ${n} different times. Which one is yours?`), none: "No time found there. Drag the sun instead.",
  eth: "Ethiopian clock", int: "International clock", make: "Make the link", making: "Making the link…", example: "Fill in an example", drag: "Drag the sun to the time",
  ready: "Now ask them to read it back", readySub: "They won’t see your answer. They’ll place the sun where they think you mean, and you’ll see it here.", copy: "Copy the message", copied: "Copied", telegram: "Telegram", whatsapp: "WhatsApp", other: "Open it as the other person",
  waiting: "Nobody has read it back yet. This page updates by itself.", agreed: "same moment", off: "means a different time", tries: (n: number) => `on try ${n}`,
  guestH: (h: string) => `${h} said a time. Show when that is.`, guestSub: "No numbers here on purpose. Put the sun where it will be in Addis Ababa at that moment.", yourName: "Your name", check: "This is when I’ll be there", checking: "Checking…",
  yes: "You both mean the same moment", late: (x: string) => `You’d be ${x} late`, early: (x: string) => `You’d be ${x} early`, means: (h: string) => `${h} means:`, you: "You put the sun at:", again: "Put the sun there to agree",
  here: "On your phone’s clock", cal: "Add to calendar", own: "Make your own", missing: "This link doesn’t lead to a plan", missingSub: "It may have been cut short when it was copied, or the plan ended more than 30 days ago.",
  errFields: "Add a title, your name and a date first.", errSun: "Move the sun first.", errName: "Add your name first.", errDate: "Pick a date from today up to two years ahead.", errFull: "This plan already has 20 read-backs.", errNet: "That didn’t go through. Check your connection and try again.",
  dawn: "dawn", noon: "noon", dusk: "dusk", midnight: "midnight", lang: "አማርኛ", hrs: (n: number) => `${n} hour${n === 1 ? "" : "s"}`, mins: (n: number) => `${n} minutes`,
  msg: (h: string, t: string, s: string) => `${t}${s ? `: “${s}”` : ""}. ${h} wants to be sure you both mean the same time. Put the sun where it will be:`,
};
const am: typeof en = {
  h1: "የትኛው ሦስት ሰዓት?", sub: "በኢትዮጵያ ሰዓት ከጠዋት ይጀምራል፤ 3 ሰዓት በውጭ አቆጣጠር ከጠዋቱ 9 ነው። ሁለታችሁም አንድ ዓይነት ጊዜ እንድትረዱ ይህን ይላኩ።",
  title: "ምን ቀጠሮ ነው?", titlePh: "ከአየር ማረፊያ መቀበል", said: "ሰዓቱን እንደሚናገሩት ይጻፉ", saidPh: "ከጠዋቱ 3 ሰዓት", date: "ቀን (በአዲስ አበባ)", host: "ስምዎ",
  could: n => (n === 1 ? "ይህ አንድ ሰዓት ብቻ ነው፦" : `ይህ ${n} የተለያዩ ሰዓቶች ሊሆን ይችላል። የእርስዎ የትኛው ነው?`), none: "ሰዓት አልተገኘም። ፀሐይዋን ይጎትቱ።",
  eth: "የኢትዮጵያ ሰዓት", int: "የውጭ ሰዓት", make: "ሊንክ ፍጠር", making: "በመፍጠር ላይ…", example: "ምሳሌ ሙላ", drag: "ፀሐይዋን ወደ ሰዓቱ ይጎትቱ",
  ready: "አሁን እንዲያረጋግጡ ይጠይቁ", readySub: "የእርስዎን መልስ አያዩም። የተረዱትን ሰዓት በፀሐይዋ ያሳያሉ፤ እዚህ ያዩታል።", copy: "መልእክቱን ቅዳ", copied: "ተቀድቷል", telegram: "Telegram", whatsapp: "WhatsApp", other: "እንደ ሌላው ሰው ክፈት",
  waiting: "እስካሁን ማንም አላረጋገጠም። ገጹ በራሱ ይታደሳል።", agreed: "አንድ ዓይነት ጊዜ", off: "ሌላ ሰዓት ተረድቷል", tries: n => `በ${n}ኛ ሙከራ`,
  guestH: h => `${h} ሰዓት ነግሮዎታል። መቼ እንደሆነ ያሳዩ።`, guestSub: "ሆን ተብሎ ቁጥር የለም። በዚያ ሰዓት ፀሐይ በአዲስ አበባ የት እንደምትሆን ያሳዩ።", yourName: "ስምዎ", check: "በዚህ ሰዓት እገኛለሁ", checking: "በማረጋገጥ ላይ…",
  yes: "ሁለታችሁም አንድ ዓይነት ጊዜ ተረድታችኋል", late: x => `${x} ይዘገዩ ነበር`, early: x => `${x} ይቀድሙ ነበር`, means: h => `${h} ያሉት፦`, you: "እርስዎ ያሳዩት፦", again: "ለመስማማት ፀሐይዋን እዚያ ያድርጉ",
  here: "በስልክዎ ሰዓት", cal: "ወደ ካላንደር ጨምር", own: "የራስዎን ይፍጠሩ", missing: "ይህ ሊንክ ቀጠሮ የለውም", missingSub: "ሲቀዳ ተቆርጦ ወይም ቀጠሮው ካለፈ ከ30 ቀን በላይ ሆኖ ሊሆን ይችላል።",
  errFields: "መጀመሪያ ርዕስ፣ ስምና ቀን ይሙሉ።", errSun: "መጀመሪያ ፀሐይዋን ያንቀሳቅሱ።", errName: "መጀመሪያ ስምዎን ይጻፉ።", errDate: "ከዛሬ እስከ ሁለት ዓመት ያለ ቀን ይምረጡ።", errFull: "ይህ ቀጠሮ 20 ማረጋገጫዎች አሉት።", errNet: "አልተላከም። ኢንተርኔትዎን አይተው እንደገና ይሞክሩ።",
  dawn: "ንጋት", noon: "እኩለ ቀን", dusk: "ምሽት", midnight: "እኩለ ሌሊት", lang: "English", hrs: n => `${n} ሰዓት`, mins: n => `${n} ደቂቃ`,
  msg: (h, t, s) => `${t}${s ? `፦ “${s}”` : ""}። ${h} አንድ ዓይነት ሰዓት መረዳታችሁን ማረጋገጥ ይፈልጋል። ፀሐይዋን በሰዓቱ ቦታ ያድርጉ፦`,
};
export const words = { en, am } satisfies Record<Lang, typeof en>;
