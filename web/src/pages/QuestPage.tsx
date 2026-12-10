import { useEffect, useState } from "react";
import type { Quest } from "../../../shared/types.ts";
import { api } from "../api.ts";
import { errorText, useT } from "../i18n.tsx";
import { questName, questStory, usePerson } from "../progress.tsx";
import { href } from "../router.ts";
import { ErrorNote } from "../components/bits.tsx";
import { BackIcon, CheckIcon } from "../components/icons.tsx";
import { QuestIcon } from "./TodayPage.tsx";

/** One quest: what it's about, its steps (ticked by what really happened) and where to go next. */
export function QuestPage({ id }: { id: number }) {
  const t = useT();
  const { today, refresh } = usePerson();
  useEffect(refresh, [id]);
  if (!today) return <section className="page" aria-busy="true" />;

  const q = today.quests.find((x) => x.id === id);
  if (!q) {
    return (
      <section className="page empty">
        <h1>{t.quest.gone}</h1>
        <a href={href.today()}>{t.quest.back}</a>
      </section>
    );
  }
  const done = q.steps.filter((s) => s.done).length;

  return (
    <article className="page quest">
      <a className="btn btn-quiet quest-back" href={href.today()}><BackIcon />{t.quest.back}</a>

      <header className={`quest-hero kind-${q.kind}`}>
        <div className="quest-hero-top">
          <span className="quest-kind"><span className="quest-glyph"><QuestIcon kind={q.kind} /></span>{t.quest.kinds[q.kind]}</span>
          <span className="reward">
            <small>{t.quest.reward}</small>
            <b dir="ltr">+{q.xp} XP</b>
          </span>
        </div>
        <h1 dir="auto">{questName(t, q)}</h1>
        <p dir="auto">{questStory(t, q)}</p>
      </header>

      <section className="quest-steps">
        <div className="quest-steps-head">
          <h2>{t.quest.steps}</h2>
          <span key={done} className="quest-count">{t.quest.of(done, q.steps.length)}</span>
        </div>
        <ol>
          {q.steps.map((s, i) => (
            <li key={i} className={s.done ? "done" : undefined}>
              <span className="mark">{s.done && <CheckIcon />}</span>
              <span dir="auto">{t.quest.step[s.key](s.names)}</span>
            </li>
          ))}
        </ol>
        <p className="hint">{t.today.stepsHint}</p>
      </section>

      <QuestAction q={q} />
    </article>
  );
}

function QuestAction({ q }: { q: Quest }) {
  const t = useT();
  const [error, setError] = useState<string | null>(null);
  if (q.done) return <p className="quest-finished"><CheckIcon />{t.quest.done} · <span dir="ltr">+{q.xp} XP</span></p>;

  const r = q.recipe;
  const xp = <span className="quest-cta-xp" dir="ltr">+{q.xp} XP</span>;
  const link = (to: string, label: string) => <a className="btn btn-primary quest-cta" href={to}><span>{label}</span>{xp}</a>;

  switch (q.kind) {
    case "kitchen": return link(href.cook(), t.quest.go.kitchen);
    case "cook": return link(href.cookMode(r!.id), t.quest.go.cook);
    case "explore": return link(href.recipe(r!.id), t.quest.go.explore);
    case "host": return link(href.recipe(r!.id, 2), t.quest.go.host);
    case "photo": return link(href.edit(r!.id), t.quest.go.photo);
    case "almost": {
      const [listed, bought] = q.steps;
      if (bought.done) return link(href.cookMode(r!.id), t.quest.go.cook);
      if (listed.done) return link(href.list(), t.quest.go.openList);
      return (
        <>
          <ErrorNote error={error} />
          <button
            type="button"
            className="btn btn-primary quest-cta"
            onClick={() => api.addToList(listed.names, r!.id).catch((e) => setError(errorText(t, e)))}
          >
            <span>{t.quest.go.listIt}</span>{xp}
          </button>
        </>
      );
    }
  }
}
