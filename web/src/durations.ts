/**
 * Find cooking times written inside a step ("מבשלים 10 דקות", "bake for 25-30 minutes",
 * "חצי שעה"), so each can become a tap-to-start timer. Ranges time the longer end: better to
 * check early than to have the timer go off before the food is ready.
 */
export interface Duration {
  start: number;
  end: number;
  seconds: number;
}

const UNIT_SECONDS: [RegExp, number][] = [
  [/^(?:שניות|שנייה|שניה|seconds?|secs?)$/i, 1],
  [/^(?:דקות|דקה|דק['׳]|minutes?|mins?)$/i, 60],
  [/^(?:שעות|שעה|hours?|hrs?)$/i, 3600],
];

const WORD_SECONDS: Record<string, number> = {
  "חצי שעה": 1800, "רבע שעה": 900, "שעה וחצי": 5400, "שעה ורבע": 4500, "שעתיים": 7200, "שעה": 3600,
  "דקה": 60, "דקותיים": 120, "חצי דקה": 30,
  "half an hour": 1800, "an hour and a half": 5400, "an hour": 3600, "a minute": 60, "one minute": 60, "one hour": 3600,
};

const NUM = String.raw`\d+(?:[.,]\d+)?`;
const UNITS = String.raw`שניות|שנייה|שניה|דקות|דקה|דק['׳]|שעות|שעה|seconds?|secs?|minutes?|mins?|hours?|hrs?`;
// Longest phrases first, so "שעה וחצי" wins over "שעה".
const WORDS = Object.keys(WORD_SECONDS).sort((a, b) => b.length - a.length).join("|");

// A number (or range) and a unit, or a written-out duration, standing as its own word.
// Hebrew may glue a one-letter prefix to the word: כשעה (about an hour), לשעה, בדקה.
const PATTERN = new RegExp(
  String.raw`(?<![\p{L}\d])(${NUM})(?:\s*(?:[-–]|to)\s*(${NUM}))?\s*(${UNITS})(?!\p{L})` +
    String.raw`|(?<!\p{L})[וכלב]?(${WORDS})(?!\p{L})`,
  "giu",
);

export function findDurations(text: string): Duration[] {
  const found: Duration[] = [];
  for (const m of text.matchAll(PATTERN)) {
    let seconds: number;
    if (m[4]) {
      seconds = WORD_SECONDS[m[4].toLowerCase()];
    } else {
      const amount = Number((m[2] ?? m[1]).replace(",", "."));
      seconds = amount * (UNIT_SECONDS.find(([re]) => re.test(m[3]))?.[1] ?? 0);
    }
    if (seconds > 0) found.push({ start: m.index!, end: m.index! + m[0].length, seconds: Math.round(seconds) });
  }
  return found;
}

/** "9:05" or "1:02:00": a countdown readout. */
export function clock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}
