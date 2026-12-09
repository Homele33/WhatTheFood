import { useCallback, useEffect, useMemo, useState } from "react";
import type { Ingredient, MatchResponse, MatchResult } from "../../../shared/types.ts";
import { api, ApiError } from "../api.ts";
import { autoDir, errorText, useT } from "../i18n.tsx";
import { go, href } from "../router.ts";
import { CoverageDots, ErrorNote, RecipeMeta } from "../components/bits.tsx";

const MAX_MISSING_KEY = "wtf.maxMissing";

export function CookPage() {
  const t = useT();
  const [ingredients, setIngredients] = useState<Ingredient[] | null>(null);
  const [pantry, setPantry] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState("");
  const [editStaples, setEditStaples] = useState(false);
  const [maxMissing, setMaxMissing] = useState(() => Number(localStorage.getItem(MAX_MISSING_KEY) ?? 2));
  const [result, setResult] = useState<MatchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.ingredients(), api.pantry()])
      .then(([ings, p]) => {
        setIngredients(ings);
        setPantry(new Set(p));
      })
      .catch((e) => setError(errorText(t, e)));
  }, []);

  const refreshMatch = useCallback(() => {
    api.match(maxMissing).then(setResult).catch((e) => setError(errorText(t, e)));
  }, [maxMissing]);

  useEffect(() => {
    localStorage.setItem(MAX_MISSING_KEY, String(maxMissing));
    refreshMatch();
  }, [maxMissing, refreshMatch]);

  async function savePantry(next: Set<number>) {
    setPantry(next);
    try {
      await api.setPantry([...next]);
      refreshMatch();
    } catch (e) {
      setError(errorText(t, e));
    }
  }

  async function toggleStaple(ing: Ingredient) {
    try {
      setIngredients(await api.updateIngredient(ing.id, { isStaple: !ing.isStaple }));
      refreshMatch();
    } catch (e) {
      setError(errorText(t, e));
    }
  }

  function onChip(ing: Ingredient) {
    if (editStaples) return void toggleStaple(ing);
    const next = new Set(pantry);
    next.has(ing.id) ? next.delete(ing.id) : next.add(ing.id);
    void savePantry(next);
  }

  async function randomCookable() {
    try {
      go(href.recipe((await api.random({ cookable: true })).id));
    } catch (e) {
      setError(e instanceof ApiError && e.status === 404 ? t.cook.nothingCookable : errorText(t, e));
    }
  }

  const f = filter.trim().toLowerCase();
  const { regular, staples } = useMemo(() => {
    const list = (ingredients ?? []).filter((i) => !f || i.name.includes(f));
    return { regular: list.filter((i) => !i.isStaple), staples: list.filter((i) => i.isStaple) };
  }, [ingredients, f]);
  const haveCount = (ingredients ?? []).filter((i) => !i.isStaple && pantry.has(i.id)).length;

  return (
    <section className="page cook">
      <div className="pantry">
        <header className="pantry-head">
          <h1>{t.cook.title}</h1>
          <p className="hint">
            {editStaples ? t.cook.hintStaples : haveCount === 0 ? t.cook.hintTap : t.cook.ticked(haveCount)}
            {!editStaples && haveCount > 0 && (
              <button type="button" className="linkish" onClick={() => savePantry(new Set())}>{t.cook.clearAll}</button>
            )}
          </p>
          <input
            type="search"
            className="pantry-filter"
            placeholder={t.cook.find}
            aria-label={t.cook.find}
            dir={autoDir(filter)}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </header>

        <ErrorNote error={error} />

        <div className={editStaples ? "chips editing" : "chips"} role="group" aria-label={t.cook.ingredients}>
          {regular.map((i) => (
            <button key={i.id} type="button" className="chip ing" aria-pressed={!editStaples && pantry.has(i.id)} onClick={() => onChip(i)}>
              <bdi>{i.name}</bdi>
            </button>
          ))}
          {ingredients && regular.length === 0 && <p className="hint">{f ? t.cook.noSuchIngredient : t.cook.addRecipeFirst}</p>}
        </div>

        <div className="staples">
          <div className="staples-head">
            <h2>{t.cook.staples}</h2>
            <button type="button" className="linkish" aria-pressed={editStaples} onClick={() => setEditStaples((v) => !v)}>
              {editStaples ? t.cook.done : t.cook.edit}
            </button>
          </div>
          <p className="hint">{t.cook.staplesHint}</p>
          <div className={editStaples ? "chips editing" : "chips"}>
            {staples.map((i) => (
              <button key={i.id} type="button" className="chip staple" disabled={!editStaples} onClick={() => onChip(i)}>
                <bdi>{i.name}</bdi>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="results" aria-live="polite">
        <div className="results-head">
          <label className="slider">
            <span>{t.cook.slider(maxMissing)}</span>
            <input type="range" min={0} max={5} value={maxMissing} onChange={(e) => setMaxMissing(Number(e.target.value))} />
          </label>
          <button type="button" className="btn btn-random" onClick={randomCookable}>
            <span aria-hidden="true">🎲</span> {t.cook.pickCookable}
          </button>
        </div>

        <h2 className="group-title">{t.cook.cookNow} <small>{result?.cookNow.length ?? 0}</small></h2>
        {result && result.cookNow.length === 0 && <p className="hint">{t.cook.cookNowEmpty}</p>}
        <ul className="matches">
          {result?.cookNow.map((m) => <MatchCard key={m.recipe.id} m={m} />)}
        </ul>

        {maxMissing > 0 && (
          <>
            <h2 className="group-title">{t.cook.almost} <small>{result?.almost.length ?? 0}</small></h2>
            {result && result.almost.length === 0 && <p className="hint">{t.cook.almostEmpty(maxMissing)}</p>}
            <ul className="matches">
              {result?.almost.map((m) => <MatchCard key={m.recipe.id} m={m} />)}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

function MatchCard({ m }: { m: MatchResult }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard?.writeText(m.missing.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <li className={m.missing.length ? "match almost" : "match ready"}>
      <a className="match-title" href={href.recipe(m.recipe.id)} dir="auto">{m.recipe.title}</a>
      <div className="match-row">
        <CoverageDots have={m.have} required={m.required} />
        <span className="hint" dir="ltr">{m.have}/{m.required}</span>
      </div>
      {m.missing.length > 0 && (
        <div className="buy">
          <span className="buy-label">{t.cook.buy}</span>
          {m.missing.map((name) => <span key={name} className="chip need" dir="auto">{name}</span>)}
          {navigator.clipboard && (
            <button type="button" className="linkish" onClick={copy}>{copied ? t.cook.copied : t.cook.copyList}</button>
          )}
        </div>
      )}
      <RecipeMeta recipe={m.recipe} />
    </li>
  );
}
