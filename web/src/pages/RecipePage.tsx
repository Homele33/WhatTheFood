import { useEffect, useState } from "react";
import type { Recipe } from "../../../shared/types.ts";
import { api } from "../api.ts";
import { go, href } from "../router.ts";
import { errorText, useT } from "../i18n.tsx";
import { ErrorNote, RecipeMeta } from "../components/bits.tsx";
import { BasketIcon, CheckIcon, LinkOutIcon, PencilIcon, TrashIcon } from "../components/icons.tsx";

/** Split instructions into steps, dropping any "1." / "2)" numbering the user typed. */
export const toSteps = (text: string) =>
  text.split(/\n+/).map((s) => s.replace(/^\s*(\d+[.)]|[-*•])\s*/, "").trim()).filter(Boolean);

export function RecipePage({ id }: { id: number }) {
  const t = useT();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [owned, setOwned] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [listed, setListed] = useState(false);

  useEffect(() => {
    api.recipe(id).then(setRecipe).catch((e) => setError(e.status === 404 ? t.recipe.gone : errorText(t, e)));
    Promise.all([api.ingredients(), api.pantry()])
      .then(([ings, pantry]) => {
        const p = new Set(pantry);
        setOwned(new Set(ings.filter((i) => i.isStaple || p.has(i.id)).map((i) => i.name)));
      })
      .catch(() => {});
  }, [id]);

  async function remove() {
    if (!recipe || !confirm(t.recipe.confirmDelete(recipe.title))) return;
    try {
      await api.deleteRecipe(recipe.id);
      go(href.recipes());
    } catch (e) {
      setError(errorText(t, e));
    }
  }

  async function addMissing(names: string[]) {
    try {
      await api.addToList(names, id);
      setListed(true);
    } catch (e) {
      setError(errorText(t, e));
    }
  }

  if (error) return <section className="page"><ErrorNote error={error} /><p><a href={href.recipes()}>{t.recipe.back}</a></p></section>;
  if (!recipe) return <section className="page" aria-busy="true" />;

  const steps = toSteps(recipe.instructions);
  const missing = recipe.ingredients.filter((i) => !i.optional && !owned.has(i.name));
  const facts = [
    recipe.servings ? t.recipe.serves(recipe.servings) : null,
    recipe.prepMin ? t.recipe.prep(recipe.prepMin) : null,
    recipe.cookMin ? t.recipe.cookTime(recipe.cookMin) : null,
  ].filter((f): f is string => f !== null);

  return (
    <article className="page recipe">
      <header className="recipe-head">
        <h1 dir="auto">{recipe.title}</h1>
        {recipe.description && <p className="lede" dir="auto">{recipe.description}</p>}
        <RecipeMeta recipe={{ tags: recipe.tags, prepMin: null, cookMin: null }} />
        {facts.length > 0 && (
          <ul className="facts">
            {facts.map((f) => <li key={f}>{f}</li>)}
          </ul>
        )}
        <div className="actions">
          <a className="btn" href={href.edit(recipe.id)}><PencilIcon />{t.recipe.edit}</a>
          <button type="button" className="btn btn-quiet" onClick={remove}><TrashIcon />{t.recipe.delete}</button>
          {recipe.sourceUrl && <a className="linkish" href={recipe.sourceUrl} target="_blank" rel="noreferrer">{t.recipe.source}<LinkOutIcon /></a>}
        </div>
      </header>

      <div className="recipe-body">
        <section className="ingredients">
          <h2>{t.recipe.ingredients}</h2>
          {missing.length > 0 ? (
            <p className="hint missing">
              {t.recipe.missing(missing.map((i) => i.name))}{" "}
              {listed ? (
                <a className="linkish listed" href={href.list()}><CheckIcon />{t.recipe.onList}</a>
              ) : (
                <button type="button" className="linkish" onClick={() => addMissing(missing.map((i) => i.name))}>
                  <BasketIcon />{t.recipe.addMissing}
                </button>
              )}
            </p>
          ) : recipe.ingredients.length > 0 ? (
            <p className="hint all">{t.recipe.haveAll}</p>
          ) : null}
          <ul>
            {recipe.ingredients.map((i) => {
              const have = owned.has(i.name);
              return (
                <li key={i.name} className={have ? "have" : i.optional ? "optional" : "need"} dir="auto">
                  <span className="mark" role="img" aria-label={have ? t.recipe.have : i.optional ? t.recipe.optionalMark : t.recipe.need}>
                    {have && <CheckIcon />}
                  </span>
                  <span className="qty">{[i.quantity, i.unit].filter(Boolean).join(" ")}</span>
                  <span className="name">
                    {i.name}
                    {i.note && <span className="note">, {i.note}</span>}
                    {i.optional && <span className="note"> {t.recipe.optional}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="steps">
          <h2>{t.recipe.method}</h2>
          {steps.length ? (
            <ol>{steps.map((s, n) => <li key={n} dir="auto">{s}</li>)}</ol>
          ) : (
            <p className="hint">{t.recipe.noSteps} <a href={href.edit(recipe.id)}>{t.recipe.addSteps}</a>.</p>
          )}
        </section>
      </div>
    </article>
  );
}
