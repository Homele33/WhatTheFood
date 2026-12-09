import { useEffect, useState } from "react";
import type { RecipeSummary, Tag } from "../../../shared/types.ts";
import { api, ApiError } from "../api.ts";
import { autoDir, errorText, useT } from "../i18n.tsx";
import { go, href, replaceHash } from "../router.ts";
import { ErrorNote, RecipeMeta } from "../components/bits.tsx";

export function RecipesPage({ initialQ, initialTags }: { initialQ: string; initialTags: string[] }) {
  const [q, setQ] = useState(initialQ);
  const [selected, setSelected] = useState<string[]>(initialTags);
  const [tags, setTags] = useState<Tag[]>([]);
  const [recipes, setRecipes] = useState<RecipeSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const t = useT();

  useEffect(() => {
    api.tags().then(setTags).catch(() => {});
  }, []);

  useEffect(() => {
    replaceHash(href.recipes(q.trim(), selected));
    let live = true;
    const timer = setTimeout(() => {
      api.recipes(q.trim(), selected)
        .then((r) => live && (setRecipes(r), setError(null)))
        .catch((e) => live && setError(errorText(t, e)));
    }, 150);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [q, selected]);

  const toggleTag = (name: string) =>
    setSelected((s) => (s.includes(name) ? s.filter((t) => t !== name) : [...s, name]));

  async function random() {
    try {
      const { id } = await api.random({ q: q.trim(), tags: selected });
      go(href.recipe(id));
    } catch (e) {
      setError(e instanceof ApiError && e.status === 404 ? t.list.noRandom : errorText(t, e));
    }
  }

  const filtered = q.trim() !== "" || selected.length > 0;

  return (
    <section className="page">
      <div className="finder">
        <label className="search">
          <span className="visually-hidden">{t.list.search}</span>
          <input
            type="search"
            placeholder={t.list.searchPlaceholder}
            dir={autoDir(q)}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
          />
        </label>
        <button type="button" className="btn btn-random" onClick={random} title={t.list.surpriseTitle}>
          <span aria-hidden="true">🎲</span> {t.list.surprise}
        </button>
      </div>

      {tags.length > 0 && (
        <div className="tagbar" role="group" aria-label={t.list.filterByTag}>
          {tags.map((tag) => (
            <button
              key={tag.name}
              type="button"
              className="chip"
              aria-pressed={selected.includes(tag.name)}
              onClick={() => toggleTag(tag.name)}
            >
              <bdi>{tag.name}</bdi> <small>{tag.recipeCount}</small>
            </button>
          ))}
          {selected.length > 0 && (
            <button type="button" className="linkish" onClick={() => setSelected([])}>{t.list.clearTags}</button>
          )}
        </div>
      )}

      <ErrorNote error={error} />

      {recipes && recipes.length === 0 && (
        <div className="empty">
          {filtered ? (
            <p>{t.list.noResults}</p>
          ) : (
            <>
              <h1>{t.list.emptyTitle}</h1>
              <p><a href={href.new()}>{t.list.emptyLink}</a>{t.list.emptyRest}</p>
            </>
          )}
        </div>
      )}

      {recipes && recipes.length > 0 && (
        <>
          <p className="count">{t.list.count(recipes.length)}</p>
          <ul className="recipe-list">
            {recipes.map((r) => (
              <li key={r.id}>
                <a href={href.recipe(r.id)}>
                  <h2 dir="auto">{r.title}</h2>
                  {r.description && <p className="desc" dir="auto">{r.description}</p>}
                  <RecipeMeta recipe={r} />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
