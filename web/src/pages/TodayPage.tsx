import { useEffect } from "react";
import type { Progress, Quest, QuestKind } from "../../../shared/types.ts";
import { useT } from "../i18n.tsx";
import { questMeta, questName, titleOf, usePerson } from "../progress.tsx";
import { href } from "../router.ts";
import { BasketIcon, CameraIcon, CheckIcon, CompassIcon, FlameIcon, PotIcon, ShelfIcon, UsersIcon } from "../components/icons.tsx";

export function QuestIcon({ kind }: { kind: QuestKind }) {
  switch (kind) {
    case "cook": return <PotIcon />;
    case "kitchen": return <ShelfIcon />;
    case "almost": return <BasketIcon />;
    case "explore": return <CompassIcon />;
    case "photo": return <CameraIcon />;
    case "host": return <UsersIcon />;
  }
}

/** Today: who you are, how far you've come, and the day's quests. */
export function TodayPage() {
  const t = useT();
  const { today, refresh } = usePerson();
  useEffect(refresh, []);
  if (!today) return <section className="page" aria-busy="true" />;

  const now = new Date();
  const open = today.quests.filter((q) => !q.done);
  return (
    <section className="page today">
      <header className="today-head">
        <div>
          <p className="today-date">{t.today.date(now)}</p>
          <h1 dir="auto">{t.today.greet(now.getHours(), today.person.name)}</h1>
        </div>
        <a className="linkish" href={href.who()}><UsersIcon />{t.today.notYou(today.person.name)}</a>
      </header>

      <LevelPanel progress={today.progress} />

      <h2 className="today-left">
        {open.length ? t.today.left(open.length, open.reduce((n, q) => n + q.xp, 0)) : t.today.allDone}
      </h2>
      <ul className="quest-grid" aria-label={t.today.quests}>
        {today.quests.map((q) => <li key={q.id}><QuestTile q={q} /></li>)}
      </ul>
    </section>
  );
}

function LevelPanel({ progress: p }: { progress: Progress }) {
  const t = useT();
  return (
    <section className="level">
      <div className="level-row">
        <span className="level-sign"><small>{t.today.levelWord}</small><b key={p.level}>{p.level}</b></span>
        <div className="level-main">
          <p className="level-line">
            <span className="level-title">{titleOf(t, p.level)}</span>
            <span className="level-xp" dir="ltr">{p.levelXp} / {p.levelNeed} XP</span>
          </p>
          <div className="xpbar" role="progressbar" aria-label="XP" aria-valuemin={0} aria-valuemax={p.levelNeed} aria-valuenow={p.levelXp}>
            <span style={{ width: `${Math.max(3, (100 * p.levelXp) / p.levelNeed)}%` }} />
          </div>
        </div>
      </div>
      <p className="level-foot">
        <span>{t.today.toNext(p.levelNeed - p.levelXp, p.level + 1)}</span>
        <span className="streak"><FlameIcon />{p.streak ? t.today.streak(p.streak) : t.today.noStreak}</span>
      </p>
    </section>
  );
}

function QuestTile({ q }: { q: Quest }) {
  const t = useT();
  return (
    <a className={`quest-tile kind-${q.kind}${q.done ? " done" : ""}`} href={href.quest(q.id)}>
      <span className="quest-kind"><span className="quest-glyph"><QuestIcon kind={q.kind} /></span>{t.quest.kinds[q.kind]}</span>
      <span className="quest-name" dir="auto">{questName(t, q)}</span>
      <span className="quest-meta" dir="auto">{questMeta(t, q)}</span>
      {q.done ? (
        <span className="quest-xp is-done"><CheckIcon />{t.quest.done}</span>
      ) : (
        <span className="quest-xp" dir="ltr">+{q.xp} XP</span>
      )}
    </a>
  );
}
