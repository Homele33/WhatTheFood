import { useEffect, useState } from "react";
import type { Ingredient, ShoppingItem } from "../../../shared/types.ts";
import { api } from "../api.ts";
import { autoDir, errorText, useT } from "../i18n.tsx";
import { href } from "../router.ts";
import { useShoppingList } from "../useShoppingList.ts";
import { ErrorNote } from "../components/bits.tsx";
import { CheckIcon, CopyIcon, PlusIcon, ShareIcon, XIcon } from "../components/icons.tsx";

export function ListPage() {
  const t = useT();
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useShoppingList((e) => setError(errorText(t, e)));
  const [draft, setDraft] = useState("");
  const [popId, setPopId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const canNativeShare = "share" in navigator;

  // Suggest the names recipes use: an item spelled the same way goes into the pantry when ticked.
  useEffect(() => {
    api.ingredients().then(setIngredients).catch(() => {});
  }, []);

  async function run(call: () => Promise<unknown>) {
    try {
      await call();
      setError(null);
    } catch (e) {
      setError(errorText(t, e));
    }
  }

  function toggle(item: ShoppingItem) {
    // Strike it through at once; the server's answer replaces this a moment later.
    setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, checked: !i.checked } : i)) ?? list);
    setPopId(item.id);
    void run(() => api.checkItem(item.id, !item.checked));
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    const names = draft.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    if (!names.length) return;
    setDraft("");
    void run(() => api.addToList(names));
  }

  async function share() {
    const text = (items ?? []).filter((i) => !i.checked).map((i) => `• ${i.name}`).join("\n");
    if (canNativeShare) {
      // A dismissed share sheet rejects; that's not an error worth showing.
      return void navigator.share({ title: t.shop.shareTitle, text }).catch(() => {});
    }
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const toBuy = (items ?? []).filter((i) => !i.checked);
  const bought = (items ?? []).filter((i) => i.checked);
  const canShare = canNativeShare || !!navigator.clipboard;
  const onList = new Set(toBuy.map((i) => i.name.toLowerCase()));
  const suggestions = ingredients.filter((i) => !onList.has(i.name));

  const row = (i: ShoppingItem) => (
    <li key={i.id} className={i.checked ? "bought" : undefined}>
      <button
        type="button"
        className={popId === i.id ? "shop-item pop" : "shop-item"}
        aria-pressed={i.checked}
        onClick={() => toggle(i)}
        onAnimationEnd={() => setPopId(null)}
      >
        <span className="mark">{i.checked && <CheckIcon />}</span>
        <span className="shop-name"><bdi>{i.name}</bdi></span>
      </button>
      {i.recipeId !== null && i.recipeTitle && (
        <a className="shop-for" href={href.recipe(i.recipeId)}><bdi>{t.shop.forRecipe(i.recipeTitle)}</bdi></a>
      )}
      <button type="button" className="icon" aria-label={t.shop.remove(i.name)} onClick={() => run(() => api.removeItem(i.id))}>
        <XIcon />
      </button>
    </li>
  );

  return (
    <section className="page shop">
      <header className="shop-head">
        <h1>{t.shop.title}</h1>
        <p className="hint">{t.shop.hint}</p>
      </header>

      <form className="shop-add" onSubmit={add}>
        <label className="visually-hidden" htmlFor="shop-add">{t.shop.addLabel}</label>
        <input
          id="shop-add"
          list="shop-suggestions"
          autoComplete="off"
          placeholder={t.shop.addPh}
          dir={autoDir(draft)}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <datalist id="shop-suggestions">
          {suggestions.map((i) => <option key={i.id} value={i.name} />)}
        </datalist>
        <button type="submit" className="btn btn-primary"><PlusIcon />{t.shop.add}</button>
      </form>

      <ErrorNote error={error} />

      {items && items.length === 0 && (
        <div className="empty">
          <h2>{t.shop.empty}</h2>
          <p>{t.shop.emptyMore}<a href={href.cook()}>{t.shop.emptyLink}</a></p>
        </div>
      )}

      {toBuy.length > 0 && <ul className="shop-list">{toBuy.map(row)}</ul>}

      {(toBuy.length > 0 || bought.length > 0) && (
        <div className="shop-tools">
          {toBuy.length > 0 && canShare && (
            <button type="button" className="btn" onClick={share}>
              {copied ? <CheckIcon /> : canNativeShare ? <ShareIcon /> : <CopyIcon />}
              {copied ? t.shop.copied : t.shop.share}
            </button>
          )}
          {bought.length > 0 && (
            <button type="button" className="btn btn-quiet" onClick={() => run(() => api.clearBought())}>{t.shop.clearBought}</button>
          )}
        </div>
      )}

      {bought.length > 0 && (
        <>
          <h2 className="shop-bought-title">{t.shop.bought} <small>{bought.length}</small></h2>
          <ul className="shop-list done">{bought.map(row)}</ul>
        </>
      )}
    </section>
  );
}
