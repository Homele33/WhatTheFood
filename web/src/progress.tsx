import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Person, Quest, TodayResponse } from "../../shared/types.ts";
import { api, PROGRESS_EVENT, setPersonHeader } from "./api.ts";
import { useT, type Dict } from "./i18n.tsx";

/** Who this device is, remembered in the browser (each phone or laptop can be someone else). */
const PERSON_KEY = "wtf.person";

function storedId(): number | null {
  const n = Number(localStorage.getItem(PERSON_KEY));
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** XP just earned, for the toast. */
export interface Gain {
  key: number;
  xp: number;
  quests: Quest[];
  /** The new level when this gain crossed one. */
  level: number | null;
}

interface PersonCtx {
  /** loading: asking the server; none: this device hasn't picked anyone; ready: today may still be null if the server is down. */
  status: "loading" | "none" | "ready";
  personId: number | null;
  today: TodayResponse | null;
  gain: Gain | null;
  choose: (p: Person) => void;
  forget: () => void;
  refresh: () => void;
  dismissGain: () => void;
}

const Ctx = createContext<PersonCtx>(null!);

export function PersonProvider({ children }: { children: ReactNode }) {
  const [personId, setPersonId] = useState<number | null>(() => {
    const id = storedId();
    setPersonHeader(id);
    return id;
  });
  const [status, setStatus] = useState<PersonCtx["status"]>(personId === null ? "none" : "loading");
  const [today, setToday] = useState<TodayResponse | null>(null);
  const [gain, setGain] = useState<Gain | null>(null);
  const current = useRef(personId);
  const last = useRef<TodayResponse | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const forget = useCallback(() => {
    localStorage.removeItem(PERSON_KEY);
    setPersonHeader(null);
    current.current = null;
    last.current = null;
    setPersonId(null);
    setToday(null);
    setStatus("none");
  }, []);

  const load = useCallback(async () => {
    const asked = current.current;
    if (asked === null) return;
    try {
      const next = await api.today();
      if (current.current !== asked) return; // switched person meanwhile
      const before = last.current;
      if (before && before.person.id === next.person.id && before.day === next.day && next.progress.xp > before.progress.xp) {
        const doneBefore = new Set(before.quests.filter((q) => q.done).map((q) => q.id));
        setGain({
          key: Date.now(),
          xp: next.progress.xp - before.progress.xp,
          quests: next.quests.filter((q) => q.done && !doneBefore.has(q.id)),
          level: next.progress.level > before.progress.level ? next.progress.level : null,
        });
      }
      last.current = next;
      setToday(next);
      setStatus("ready");
    } catch (e) {
      // This person was removed on another device: pick again.
      if ((e as { code?: string }).code === "no_person") forget();
      else setStatus("ready");
    }
  }, [forget]);

  // Pantry taps come in bursts: settle before asking.
  const refresh = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(load, 250);
  }, [load]);

  const choose = useCallback((p: Person) => {
    localStorage.setItem(PERSON_KEY, String(p.id));
    setPersonHeader(p.id);
    current.current = p.id;
    last.current = null;
    setPersonId(p.id);
    setToday(null);
    setGain(null);
    setStatus("loading");
    void load();
  }, [load]);

  useEffect(() => {
    void load();
    const onVisible = () => document.visibilityState === "visible" && refresh();
    addEventListener(PROGRESS_EVENT, refresh);
    addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      removeEventListener(PROGRESS_EVENT, refresh);
      removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
    <Ctx.Provider value={{ status, personId, today, gain, choose, forget, refresh, dismissGain: () => setGain(null) }}>
      {children}
    </Ctx.Provider>
  );
}

export const usePerson = () => useContext(Ctx);

/** The kitchen-brigade title for a level. */
export function titleOf(t: Dict, level: number): string {
  const bands = [1, 3, 6, 10, 14, 20];
  let i = 0;
  while (i + 1 < bands.length && level >= bands[i + 1]) i++;
  return t.today.titles[i];
}

export const questName = (t: Dict, q: Quest) => q.recipe?.title ?? t.quest.kitchenName;

export function questMeta(t: Dict, q: Quest): string {
  if (q.kind === "almost") return t.quest.meta.almost(q.steps[0]?.names ?? []);
  return t.quest.meta[q.kind]();
}

export function questStory(t: Dict, q: Quest): string {
  const title = q.recipe?.title ?? "";
  if (q.kind === "almost") return t.quest.story.almost(title, q.steps[0]?.names ?? []);
  return t.quest.story[q.kind](title);
}

/** "+60 XP": a stamp at the bottom of the screen when something pays. */
export function GainToast() {
  const t = useT();
  const { gain, dismissGain } = usePerson();
  useEffect(() => {
    if (!gain) return;
    const id = setTimeout(dismissGain, 4500);
    return () => clearTimeout(id);
  }, [gain?.key]);
  return (
    <div className="gain-slot" aria-live="polite">
      {gain && (
        <button key={gain.key} type="button" className="gain" onClick={dismissGain}>
          <b className="gain-xp" dir="ltr">+{gain.xp} XP</b>
          <span className="gain-lines">
            {gain.level !== null && <strong>{t.toast.levelUp(gain.level, titleOf(t, gain.level))}</strong>}
            {gain.quests.map((q) => (
              <span key={q.id}>{t.toast.quest(t.quest.kinds[q.kind])}: <span dir="auto">{questName(t, q)}</span></span>
            ))}
            {gain.quests.length === 0 && gain.level === null && <span>{t.toast.cooked}</span>}
          </span>
        </button>
      )}
    </div>
  );
}
