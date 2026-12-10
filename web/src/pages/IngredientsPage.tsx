import { useEffect, useMemo, useState } from "react";
import type { Ingredient } from "../../../shared/types.ts";
import { api, ApiError } from "../api.ts";
import { autoDir, errorText, useT } from "../i18n.tsx";
import { href } from "../router.ts";
import { ErrorNote } from "../components/bits.tsx";
import { CheckIcon, PencilIcon } from "../components/icons.tsx";

/** Rename ingredients and merge duplicates ("בצל" / "בצל יבש") so matching sees one name. */
export function IngredientsPage() {
  const t = useT();
  const [ingredients, setIngredients] = useState<Ingredient[] | null>(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null);
  const [clash, setClash] = useState<{ from: number; into: Ingredient } | null>(null);
  const [merging, setMerging] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [chosenKeep, setChosenKeep] = useState<number | null>(null);

  useEffect(() => {
    api.ingredients().then(setIngredients).catch((e) => setError(errorText(t, e)));
  }, []);

  const f = filter.trim().toLowerCase();
  const shown = useMemo(() => (ingredients ?? []).filter((i) => !f || i.name.includes(f)), [ingredients, f]);
  const byId = useMemo(() => new Map((ingredients ?? []).map((i) => [i.id, i])), [ingredients]);

  function done(list: Ingredient[], message: string | null = null) {
    setIngredients(list);
    setEditing(null);
    setClash(null);
    setError(null);
    setNotice(message);
  }

  async function rename(id: number, name: string) {
    if (!name.trim() || name.trim().toLowerCase() === byId.get(id)?.name) return setEditing(null);
    try {
      done(await api.updateIngredient(id, { name }));
    } catch (e) {
      const other = ingredients?.find((i) => i.name === name.trim().replace(/\s+/g, " ").toLowerCase());
      if (e instanceof ApiError && e.code === "ingredient_exists" && other) setClash({ from: id, into: other });
      else setError(errorText(t, e));
    }
  }

  async function merge(from: number[], into: number) {
    try {
      done(await api.mergeIngredients(from, into), t.ingredientsAdmin.merged(byId.get(into)?.name ?? ""));
      setPicked([]);
      setChosenKeep(null);
    } catch (e) {
      setError(errorText(t, e));
    }
  }

  function togglePick(id: number) {
    setPicked(picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id]);
  }

  // Keep the name the user chose, else the most-used one: it is usually the one the recipes agree on.
  const keep = chosenKeep !== null && picked.includes(chosenKeep)
    ? chosenKeep
    : [...picked].sort((a, b) => (byId.get(b)?.recipeCount ?? 0) - (byId.get(a)?.recipeCount ?? 0))[0] ?? null;

  return (
    <section className="page admin">
      <header className="admin-head">
        <p><a className="linkish" href={href.cook()}>{t.ingredientsAdmin.back}</a></p>
        <h1>{t.ingredientsAdmin.title}</h1>
        <p className="hint">{merging ? t.ingredientsAdmin.mergeHint : t.ingredientsAdmin.hint}</p>
        <div className="admin-tools">
          <input
            type="search"
            className="pantry-filter"
            placeholder={t.ingredientsAdmin.find}
            aria-label={t.ingredientsAdmin.find}
            dir={autoDir(filter)}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button
            type="button"
            className={merging ? "btn btn-primary" : "btn"}
            aria-pressed={merging}
            onClick={() => { setMerging((m) => !m); setPicked([]); setChosenKeep(null); setEditing(null); setNotice(null); }}
          >
            {merging ? t.ingredientsAdmin.done : t.ingredientsAdmin.mergeMode}
          </button>
        </div>
      </header>

      <ErrorNote error={error} />
      {notice && <p className="notice" role="status">{notice}</p>}

      <ul className="admin-list">
        {shown.map((i) => (
          <li key={i.id} className={picked.includes(i.id) ? "picked" : undefined}>
            {editing?.id === i.id ? (
              <form className="rename" onSubmit={(e) => { e.preventDefault(); void rename(i.id, editing.name); }}>
                <input
                  autoFocus
                  aria-label={t.ingredientsAdmin.rename(i.name)}
                  dir={autoDir(editing.name)}
                  value={editing.name}
                  onChange={(e) => setEditing({ id: i.id, name: e.target.value })}
                  onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                />
                <button type="submit" className="btn btn-primary">{t.ingredientsAdmin.save}</button>
                <button type="button" className="btn btn-quiet" onClick={() => setEditing(null)}>{t.ingredientsAdmin.cancel}</button>
              </form>
            ) : merging ? (
              <button type="button" className="admin-row" aria-pressed={picked.includes(i.id)} onClick={() => togglePick(i.id)}>
                <span className="mark">{picked.includes(i.id) && <CheckIcon />}</span>
                <span className="admin-name"><bdi>{i.name}</bdi></span>
                <Counts i={i} />
              </button>
            ) : (
              <button
                type="button"
                className="admin-row"
                aria-label={t.ingredientsAdmin.rename(i.name)}
                onClick={() => { setEditing({ id: i.id, name: i.name }); setClash(null); }}
              >
                <PencilIcon />
                <span className="admin-name"><bdi>{i.name}</bdi></span>
                <Counts i={i} />
              </button>
            )}
            {clash?.from === i.id && (
              <div className="clash" role="alert">
                <span>{t.ingredientsAdmin.clash(clash.into.name)}</span>
                <button type="button" className="btn btn-primary" onClick={() => merge([clash.from], clash.into.id)}>
                  {t.ingredientsAdmin.mergeInto}
                </button>
                <button type="button" className="btn btn-quiet" onClick={() => setClash(null)}>{t.ingredientsAdmin.cancel}</button>
              </div>
            )}
          </li>
        ))}
        {ingredients && shown.length === 0 && <li className="hint">{t.ingredientsAdmin.none}</li>}
      </ul>

      {merging && picked.length >= 2 && keep !== null && (
        <div className="sticky-actions merge-bar">
          <fieldset className="keep">
            <legend>{t.ingredientsAdmin.keep}</legend>
            {picked.map((id) => (
              <label key={id} className="chip" data-on={keep === id}>
                <input type="radio" name="keep" checked={keep === id} onChange={() => setChosenKeep(id)} />
                <bdi>{byId.get(id)?.name}</bdi>
              </label>
            ))}
          </fieldset>
          <button type="button" className="btn btn-primary" onClick={() => merge(picked.filter((p) => p !== keep), keep)}>
            {t.ingredientsAdmin.merge(picked.length)}
          </button>
        </div>
      )}
    </section>
  );
}

function Counts({ i }: { i: Ingredient }) {
  const t = useT();
  return (
    <span className="admin-counts">
      {i.isStaple && <span className="tag">{t.ingredientsAdmin.staple}</span>}
      <span>{t.ingredientsAdmin.recipes(i.recipeCount)}</span>
    </span>
  );
}
