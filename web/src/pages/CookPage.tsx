import { useCallback, useEffect, useMemo, useState } from "react";
import type { Ingredient, MatchResponse, MatchResult } from "../../../shared/types.ts";
import { api, ApiError } from "../api.ts";
import { autoDir, errorText, useT } from "../i18n.tsx";
import { go, href } from "../router.ts";
import { CoverageDots, ErrorNote, RecipeMeta, useRoll } from "../components/bits.tsx";
import { ArrowDownIcon, BasketIcon, CheckIcon, CopyIcon, DiceIcon } from "../components/icons.tsx";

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
  const [popId, setPopId] = useState<number | null>(null);
  const { rolling, roll } = useRoll();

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
    setPopId(ing.id);
    if (editStaples) return void toggleStaple(ing);
    const next = new Set(pantry);
    next.has(ing.id) ? next.delete(ing.id) : next.add(ing.id);
    void savePantry(next);
  }

  async function randomCookable() {
    try {
      await roll(() => api.random({ cookable: true }), ({ id }) => go(href.recipe(id)));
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

        <div className={editStaples ? "signs editing" : "signs"} role="group" aria-label={t.cook.ingredients}>
          {regular.map((i) => {
            const on = !editStaples && pantry.has(i.id);
            return (
              <button
                key={i.id}
                type="button"
                className={popId === i.id ? "sign pop" : "sign"}
                aria-pressed={on}
                onClick={() => onChip(i)}
                onAnimationEnd={() => setPopId(null)}
              >
                {on && <CheckIcon />}
                <bdi>{i.name}</bdi>
              </button>
            );
          })}
          {ingredients && regular.length === 0 && <p className="hint">{f ? t.cook.noSuchIngredient : t.cook.addRecipeFirst}</p>}
        </div>

        <div className="staples">
          <div className="staples-head">
            <h2>{t.cook.staples}</h2>
            <span className="staples-tools">
              <a className="linkish" href={href.ingredients()}>{t.cook.manage}</a>
              <button type="button" className="linkish" aria-pressed={editStaples} onClick={() => setEditStaples((v) => !v)}>
                {editStaples ? t.cook.done : t.cook.edit}
              </button>
            </span>
          </div>
          <p className="hint">{t.cook.staplesHint}</p>
          <div className={editStaples ? "signs editing" : "signs"}>
            {staples.map((i) => (
              <button
                key={i.id}
                type="button"
                className={popId === i.id ? "sign staple pop" : "sign staple"}
                disabled={!editStaples}
                onClick={() => onChip(i)}
                onAnimationEnd={() => setPopId(null)}
              >
                <bdi>{i.name}</bdi>
              </button>
            ))}
          </div>
        </div>

        {result && (
          <a className="jump" href="#results" onClick={(e) => { e.preventDefault(); document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }); }}>
            {/* keyed on the counts, so a tap re-stamps them even with the results off-screen */}
            {t.cook.cookNow} <b key={`n${result.cookNow.length}`}>{result.cookNow.length}</b>
            {maxMissing > 0 && <>{t.cook.almost} <b key={`a${result.almost.length}`} className="almost">{result.almost.length}</b></>}
            <ArrowDownIcon />
          </a>
        )}
      </div>

      <div className="results" id="results" aria-live="polite">
        <div className="results-head">
          <label className="slider">
            <span>{t.cook.slider(maxMissing)}</span>
            <input type="range" min={0} max={5} value={maxMissing} onChange={(e) => setMaxMissing(Number(e.target.value))} />
          </label>
          <button type="button" className={rolling ? "btn btn-random rolling" : "btn btn-random"} onClick={randomCookable}>
            <DiceIcon /> {t.cook.pickCookable}
          </button>
        </div>

        <h2 className="group-title ready">{t.cook.cookNow} <small>{result?.cookNow.length ?? 0}</small></h2>
        {result && result.cookNow.length === 0 && <p className="hint">{t.cook.cookNowEmpty}</p>}
        <ul className="matches">
          {result?.cookNow.map((m) => <MatchCard key={m.recipe.id} m={m} />)}
        </ul>

        {maxMissing > 0 && (
          <>
            <h2 className="group-title almost">{t.cook.almost} <small>{result?.almost.length ?? 0}</small></h2>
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
  const [listed, setListed] = useState(false);
  async function addToList() {
    try {
      await api.addToList(m.missing, m.recipe.id);
      setListed(true);
    } catch {
      // The list page shows errors; here the button just stays as it was.
    }
  }
  async function copy() {
    await navigator.clipboard?.writeText(m.missing.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <li className={m.missing.length ? "match almost" : "match ready"}>
      <a className="match-title" href={href.recipe(m.recipe.id)} dir="auto">{m.recipe.title}</a>
      {/* keyed on the count, so it re-stamps whenever the pantry changes it */}
      <span key={`${m.have}/${m.required}`} className="stamp" dir="ltr" aria-hidden="true">{m.have}/{m.required}</span>
      <CoverageDots have={m.have} required={m.required} />
      {m.missing.length > 0 && (
        <div className="buy">
          <span className="buy-label">{t.cook.buy}</span>
          {m.missing.map((name) => <span key={name} className="chip need" dir="auto">{name}</span>)}
          {listed ? (
            <a className="linkish listed" href={href.list()}><CheckIcon />{t.cook.onList}</a>
          ) : (
            <button type="button" className="linkish" onClick={addToList}><BasketIcon />{t.cook.addToList}</button>
          )}
          {navigator.clipboard && (
            <button type="button" className="linkish" onClick={copy}>{copied ? <CheckIcon /> : <CopyIcon />}{copied ? t.cook.copied : t.cook.copyList}</button>
          )}
        </div>
      )}
      <RecipeMeta recipe={m.recipe} />
    </li>
  );
}
