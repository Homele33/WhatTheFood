import type { ReactNode } from "react";
import { clock, findDurations } from "../durations.ts";
import { useT } from "../i18n.tsx";
import { useTimers } from "../timers.tsx";
import { TimerIcon } from "./icons.tsx";

/** A step's text, with every cooking time in it turned into a tap-to-start timer. */
export function StepText({ text, step, recipe }: { text: string; step: number; recipe: { id: number; title: string } }) {
  const t = useT();
  const { timers, now, start, cancel } = useTimers();
  const out: ReactNode[] = [];
  let last = 0;
  for (const d of findDurations(text)) {
    const label = text.slice(d.start, d.end);
    const key = `${recipe.id}:${step}:${d.start}`;
    const running = timers.find((tm) => tm.key === key);
    out.push(text.slice(last, d.start));
    // Keep a trailing "." or "," with the chip, so it never wraps onto a line of its own.
    const tail = /^[.,;:!?)]+/.exec(text.slice(d.end))?.[0] ?? "";
    out.push(
      <span key={key} className="nobr"><button
        type="button"
        className={running?.ringing ? "timer-chip ringing" : running ? "timer-chip running" : "timer-chip"}
        aria-label={running ? undefined : t.timers.start(label)}
        onClick={() => {
          if (running?.ringing) cancel(key);
          else if (!running) start({ key, label, recipeId: recipe.id, recipeTitle: recipe.title, seconds: d.seconds });
        }}
      >
        <TimerIcon />
        {running ? (running.ringing ? t.timers.done : <span dir="ltr">{clock((running.endsAt - now) / 1000)}</span>) : label}
      </button>{tail}</span>,
    );
    last = d.end + tail.length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}
