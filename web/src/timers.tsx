import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clock } from "./durations.ts";
import { useT } from "./i18n.tsx";
import { href } from "./router.ts";
import { PlusIcon, TimerIcon, XIcon } from "./components/icons.tsx";

/**
 * Kitchen timers that outlive the page they were started on. Each stores when it ends, not how
 * long is left, so a reload, a locked phone or a throttled background tab can't make it drift.
 */
export interface Timer {
  /** Where it was started (recipe, step, place in the step): a chip finds its own timer by this. */
  key: string;
  label: string;
  recipeId: number;
  recipeTitle: string;
  endsAt: number;
  ringing: boolean;
}

interface Timers {
  timers: Timer[];
  now: number;
  start: (t: Omit<Timer, "endsAt" | "ringing"> & { seconds: number }) => void;
  cancel: (key: string) => void;
  addMinute: (key: string) => void;
}

const STORE_KEY = "wtf.timers";
const TimersContext = createContext<Timers | null>(null);

function load(): Timer[] {
  try {
    const list = JSON.parse(localStorage.getItem(STORE_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((t) => typeof t?.endsAt === "number" && typeof t?.key === "string") : [];
  } catch {
    return [];
  }
}

// One shared AudioContext, created on the tap that starts a timer: browsers only let a page
// make sound after the user has touched it.
let audio: AudioContext | null = null;
function unlockAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
  } catch {
    audio = null;
  }
}

/** Three short rising beeps: loud enough over a fan, short enough not to grate. */
function beep() {
  navigator.vibrate?.([200, 100, 200, 100, 400]);
  if (!audio) return;
  const t0 = audio.currentTime;
  [880, 988, 1175].forEach((freq, i) => {
    const osc = audio!.createOscillator(), gain = audio!.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    const at = t0 + i * 0.22;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
    osc.connect(gain).connect(audio!.destination);
    osc.start(at);
    osc.stop(at + 0.2);
  });
}

const RING_EVERY_MS = 6000;
const RING_FOR_MS = 60_000;

export function TimersProvider({ children }: { children: ReactNode }) {
  const [timers, setTimers] = useState<Timer[]>(load);
  const [now, setNow] = useState(Date.now);
  const lastRing = useRef(new Map<string, number>());

  useEffect(() => localStorage.setItem(STORE_KEY, JSON.stringify(timers)), [timers]);

  // Other tabs see the same timers. After a reload, the first tap anywhere re-arms the sound.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === STORE_KEY && setTimers(load());
    addEventListener("storage", onStorage);
    addEventListener("pointerdown", unlockAudio);
    return () => {
      removeEventListener("storage", onStorage);
      removeEventListener("pointerdown", unlockAudio);
    };
  }, []);

  const active = timers.length > 0;
  useEffect(() => {
    if (!active) return;
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, [active]);

  // Ring timers that have run out: right away, then every few seconds for a minute.
  useEffect(() => {
    const due = timers.filter((t) => t.endsAt <= now);
    if (due.some((t) => !t.ringing)) setTimers((list) => list.map((t) => (t.endsAt <= now ? { ...t, ringing: true } : t)));
    const shouldBeep = due.some((t) => {
      const last = lastRing.current.get(t.key) ?? 0;
      if (now - t.endsAt > RING_FOR_MS || now - last < RING_EVERY_MS) return false;
      lastRing.current.set(t.key, now);
      return true;
    });
    if (shouldBeep) beep();
  }, [now, timers]);

  const start: Timers["start"] = useCallback(({ seconds, ...t }) => {
    unlockAudio();
    setNow(Date.now());
    setTimers((list) => [...list.filter((x) => x.key !== t.key), { ...t, endsAt: Date.now() + seconds * 1000, ringing: false }]);
  }, []);
  const cancel = useCallback((key: string) => {
    lastRing.current.delete(key);
    setTimers((list) => list.filter((t) => t.key !== key));
  }, []);
  const addMinute = useCallback((key: string) => {
    unlockAudio();
    lastRing.current.delete(key);
    setTimers((list) =>
      list.map((t) => (t.key === key ? { ...t, endsAt: Math.max(t.endsAt, Date.now()) + 60_000, ringing: false } : t)),
    );
  }, []);

  const value = useMemo(() => ({ timers, now, start, cancel, addMinute }), [timers, now, start, cancel, addMinute]);
  return <TimersContext.Provider value={value}>{children}</TimersContext.Provider>;
}

export function useTimers(): Timers {
  const ctx = useContext(TimersContext);
  if (!ctx) throw new Error("useTimers outside TimersProvider");
  return ctx;
}

/** The running timers, pinned to the corner of every page. */
export function TimerTray() {
  const t = useT();
  const { timers, now, cancel, addMinute } = useTimers();
  if (!timers.length) return null;
  return (
    <aside className="timer-tray" aria-label={t.timers.label}>
      {[...timers].sort((a, b) => a.endsAt - b.endsAt).map((tm) => (
        <div key={tm.key} className={tm.ringing ? "timer ringing" : "timer"} role={tm.ringing ? "alert" : undefined}>
          <TimerIcon />
          <span className="timer-clock" dir={tm.ringing ? undefined : "ltr"}>{tm.ringing ? t.timers.done : clock((tm.endsAt - now) / 1000)}</span>
          <a className="timer-label" href={href.recipe(tm.recipeId)}><bdi>{tm.recipeTitle}</bdi> · <bdi>{tm.label}</bdi></a>
          <button type="button" className="timer-btn" aria-label={t.timers.addMinute} onClick={() => addMinute(tm.key)}>
            <PlusIcon /><span aria-hidden="true">1</span>
          </button>
          <button type="button" className="timer-btn" aria-label={tm.ringing ? t.timers.dismiss : t.timers.cancel} onClick={() => cancel(tm.key)}>
            <XIcon />
          </button>
        </div>
      ))}
    </aside>
  );
}
