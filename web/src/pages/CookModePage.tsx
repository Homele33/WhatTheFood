import { useEffect, useRef, useState } from "react";
import type { Recipe } from "../../../shared/types.ts";
import { api } from "../api.ts";
import { errorText, useT } from "../i18n.tsx";
import { scaleQty } from "../quantity.ts";
import { href } from "../router.ts";
import { useWakeLock } from "../useWakeLock.ts";
import { ErrorNote } from "../components/bits.tsx";
import { StepText } from "../components/StepText.tsx";
import { ArrowNextIcon, CheckIcon, ListIcon, XIcon } from "../components/icons.tsx";
import { toSteps } from "./RecipePage.tsx";
import { usePerson } from "../progress.tsx";

const stepKey = (id: number) => `wtf.cook.${id}`;

/** One step at a time, in type you can read from across the counter, with the screen kept on. */
export function CookModePage({ id, scale }: { id: number; scale: number }) {
  const t = useT();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStepState] = useState(() => Number(sessionStorage.getItem(stepKey(id)) ?? 0) || 0);
  const [used, setUsed] = useState<Set<string>>(new Set());
  const sheet = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const wake = useWakeLock();
  const { today } = usePerson();
  const logged = useRef(false);

  useEffect(() => {
    api.recipe(id).then(setRecipe).catch((e) => setError(errorText(t, e)));
  }, [id]);

  const steps = recipe ? toSteps(recipe.instructions) : [];
  const last = steps.length; // the "done" card sits after the last step
  const setStep = (n: number) => {
    const next = Math.max(0, Math.min(n, last));
    setStepState(next);
    sessionStorage.setItem(stepKey(id), String(next));
  };

  // Arrow keys follow the reading direction: in Hebrew the next step is to the left.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet.current?.open || e.altKey || e.metaKey || e.ctrlKey) return;
      const rtl = document.documentElement.dir === "rtl";
      if (e.key === "ArrowLeft") setStep(step + (rtl ? 1 : -1));
      else if (e.key === "ArrowRight") setStep(step + (rtl ? -1 : 1));
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  function onTouchEnd(e: React.TouchEvent) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x, dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    // Swipe the page the way a book turns: towards the reading direction's start.
    const rtl = document.documentElement.dir === "rtl";
    setStep(step + ((dx < 0) !== rtl ? 1 : -1));
  }

  // Reaching the end counts as cooking it (once per visit), for quests and XP.
  useEffect(() => {
    if (!recipe || step < last || last === 0 || logged.current) return;
    logged.current = true;
    api.cooked(id, scale).catch(() => (logged.current = false));
  }, [recipe, step, last]);

  const exit = href.recipe(id, scale);
  if (error) return <section className="page"><ErrorNote error={error} /><p><a href={exit}>{t.cookMode.exit}</a></p></section>;
  if (!recipe) return <section className="cookmode" aria-busy="true" />;

  const toggleUsed = (name: string) =>
    setUsed((s) => {
      const next = new Set(s);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });

  return (
    <section
      className="cookmode"
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={onTouchEnd}
    >
      <header className="cookmode-bar">
        <a className="btn btn-quiet cookmode-exit" href={exit}><XIcon />{t.cookMode.exit}</a>
        <h1 dir="auto">{recipe.title}</h1>
        <button type="button" className="btn" onClick={() => sheet.current?.showModal()}><ListIcon />{t.recipe.ingredients}</button>
      </header>

      <div className="cookmode-progress" aria-hidden="true">
        {steps.map((_, n) => <span key={n} className={n < step ? "past" : n === step ? "now" : undefined} />)}
      </div>

      {step < last ? (
        <article className="cookmode-step" key={step} aria-live="polite">
          <p className="cookmode-count">{t.cookMode.stepOf(step + 1, last)}</p>
          <p className="cookmode-text" dir="auto">
            <StepText text={steps[step]} step={step} recipe={recipe} />
          </p>
        </article>
      ) : (
        <article className="cookmode-step cookmode-done" key="done" aria-live="polite">
          <p className="cookmode-text">{last ? t.cookMode.done : t.recipe.noSteps}</p>
          {last > 0 && today && <p className="hint" dir="auto">{t.cookMode.logged(today.person.name)}</p>}
          <a className="btn btn-primary" href={exit}>{t.cookMode.backToRecipe}</a>
        </article>
      )}

      <nav className="cookmode-nav" aria-label={t.cookMode.steps}>
        <button type="button" className="btn cookmode-prev" disabled={step === 0} onClick={() => setStep(step - 1)}>
          <ArrowNextIcon className="flip-back" />{t.cookMode.prev}
        </button>
        {step < last && (
          <button type="button" className="btn btn-primary cookmode-next" onClick={() => setStep(step + 1)}>
            {step === last - 1 ? t.cookMode.finish : t.cookMode.next}<ArrowNextIcon />
          </button>
        )}
      </nav>

      <p className="cookmode-wake hint">{wake === "off" ? t.cookMode.wakeOff : t.cookMode.wakeOn}</p>

      <dialog ref={sheet} className="cookmode-sheet" onClick={(e) => e.target === sheet.current && sheet.current.close()}>
        <div className="cookmode-sheet-head">
          <h2>{t.recipe.ingredients}</h2>
          <button type="button" className="icon" aria-label={t.cookMode.close} onClick={() => sheet.current?.close()}><XIcon /></button>
        </div>
        <ul>
          {recipe.ingredients.map((i) => (
            <li key={i.name}>
              <button type="button" aria-pressed={used.has(i.name)} onClick={() => toggleUsed(i.name)}>
                <span className="mark">{used.has(i.name) && <CheckIcon />}</span>
                <span className="qty">{[scaleQty(i.quantity, scale, i.unit), i.unit].filter(Boolean).join(" ")}</span>
                <span className="name" dir="auto">
                  {i.name}
                  {i.note && <span className="note">, {i.note}</span>}
                  {i.optional && <span className="note"> {t.recipe.optional}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="hint">{t.cookMode.tickHint}</p>
      </dialog>
    </section>
  );
}
