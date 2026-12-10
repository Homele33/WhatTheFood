import { test } from "node:test";
import assert from "node:assert/strict";
import { clock, findDurations } from "../web/src/durations.ts";

const secs = (text: string) => findDurations(text).map((d) => d.seconds);
const spans = (text: string) => findDurations(text).map((d) => text.slice(d.start, d.end));

test("finds Hebrew cooking times", () => {
  assert.deepEqual(secs("מבשלים על אש קטנה 10 דקות."), [600]);
  assert.deepEqual(spans("מאדים בצל ופלפל, כ-8 דקות."), ["8 דקות"]);
  assert.deepEqual(secs("מבשלים 5-7 דקות"), [420]);
  assert.deepEqual(secs("מוסיפים שום ומבשלים דקה."), [60]);
  assert.deepEqual(secs("מצננים חצי שעה"), [1800]);
  assert.deepEqual(secs("אופים שעה וחצי"), [5400]);
  assert.deepEqual(secs("מתפיחים שעתיים"), [7200]);
  assert.deepEqual(secs("מבשלים כשעה"), [3600]);
  assert.deepEqual(secs("טורפים 30 שניות"), [30]);
  assert.deepEqual(secs("מבשלים 3 שעות"), [10800]);
  assert.deepEqual(secs("ממתינים 10 דק׳"), [600]);
});

test("ignores numbers that aren't times", () => {
  assert.deepEqual(spans("צולים ב-200 מעלות כ-25 דקות."), ["25 דקות"]);
  assert.deepEqual(secs("מוסיפים 2 כוסות מים"), []);
  assert.deepEqual(secs("מגישים עם הבצל המטוגן"), []);
  assert.deepEqual(secs("שניים מהם"), []);
  assert.deepEqual(secs("אחרי שבועיים"), []);
});

test("finds English cooking times", () => {
  assert.deepEqual(secs("Simmer for 10 minutes, then rest 5 min."), [600, 300]);
  assert.deepEqual(secs("Bake 25-30 minutes"), [1800]);
  assert.deepEqual(secs("Bake 25 to 30 mins"), [1800]);
  assert.deepEqual(secs("Chill for half an hour"), [1800]);
  assert.deepEqual(secs("Roast 1.5 hours"), [5400]);
  assert.deepEqual(secs("Add 2 minced cloves"), []);
});

test("formats a countdown", () => {
  assert.equal(clock(605), "10:05");
  assert.equal(clock(59.2), "1:00");
  assert.equal(clock(3720), "1:02:00");
  assert.equal(clock(-3), "0:00");
});
