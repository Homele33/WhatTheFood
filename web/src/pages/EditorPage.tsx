import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import type { Ingredient, RecipeIngredient, RecipeInput, Tag } from "../../../shared/types.ts";
import { api } from "../api.ts";
import { go, href } from "../router.ts";
import { ErrorNote } from "../components/bits.tsx";
import { CameraIcon, DownIcon, PlusIcon, TrashIcon, UpIcon, XIcon } from "../components/icons.tsx";
import { autoDir, errorText, useT } from "../i18n.tsx";
import { parseIngredientLine } from "../parseIngredients.ts";
import { photoUrl, shrinkPhoto } from "../photo.ts";

const blankRow = (): RecipeIngredient => ({ name: "", quantity: "", unit: "", note: "", optional: false });
const blank = (): RecipeInput => ({
  title: "", description: "", instructions: "", servings: null, prepMin: null, cookMin: null,
  sourceUrl: "", tags: [], ingredients: [blankRow(), blankRow(), blankRow()],
});

/** The photo slot: the saved one, a new one waiting for Save, or one to remove on Save. */
type PhotoState =
  | { kind: "none" }
  | { kind: "saved"; version: string }
  | { kind: "new"; blob: Blob; preview: string }
  | { kind: "remove" };

const numOrNull = (v: string) => (v === "" ? null : Math.max(0, Math.round(Number(v))));

export function EditorPage({ id }: { id?: number }) {
  const t = useT();
  const [form, setForm] = useState<RecipeInput | null>(id ? null : blank());
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [paste, setPaste] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhotoState] = useState<PhotoState>({ kind: "none" });
  const [shrinking, setShrinking] = useState(false);

  const setPhoto = (next: PhotoState) =>
    setPhotoState((prev) => {
      if (prev.kind === "new") URL.revokeObjectURL(prev.preview);
      return next;
    });

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setShrinking(true);
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ kind: "new", blob, preview: URL.createObjectURL(blob) });
      setError(null);
    } catch {
      setError(t.errors.photo_unreadable);
    } finally {
      setShrinking(false);
    }
  }

  useEffect(() => {
    api.ingredients().then(setAllIngredients).catch(() => {});
    api.tags().then(setAllTags).catch(() => {});
    if (id) {
      api.recipe(id)
        .then(({ id: _i, createdAt: _c, updatedAt: _u, photoVersion, ...r }) => {
          setForm({ ...r, ingredients: [...r.ingredients, blankRow()] });
          if (photoVersion) setPhotoState({ kind: "saved", version: photoVersion });
        })
        .catch((e) => setError(errorText(t, e)));
    }
  }, [id]);

  if (!form) return <section className="page"><ErrorNote error={error} /></section>;

  const set = <K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) => setForm({ ...form, [key]: value });
  const setRow = (i: number, patch: Partial<RecipeIngredient>) =>
    set("ingredients", form.ingredients.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  const removeRow = (i: number) => set("ingredients", form.ingredients.filter((_, n) => n !== i));
  const moveRow = (i: number, d: -1 | 1) => {
    const rows = [...form.ingredients];
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    [rows[i], rows[j]] = [rows[j], rows[i]];
    set("ingredients", rows);
  };

  function addTag(raw: string) {
    const names = raw.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
    const next = [...form!.tags];
    for (const n of names) if (!next.includes(n)) next.push(n);
    setForm({ ...form!, tags: next });
    setTagDraft("");
  }
  function onTagKey(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && tagDraft.trim()) {
      e.preventDefault();
      addTag(tagDraft);
    } else if (e.key === "Backspace" && !tagDraft && form!.tags.length) {
      set("tags", form!.tags.slice(0, -1));
    }
  }

  function applyPaste() {
    const parsed = (paste ?? "").split("\n").map(parseIngredientLine).filter((r): r is RecipeIngredient => r !== null);
    const kept = form!.ingredients.filter((r) => r.name.trim());
    setForm({ ...form!, ingredients: [...kept, ...parsed, blankRow()] });
    setPaste(null);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    const payload = {
      ...form,
      tags: tagDraft.trim() ? [...form.tags, tagDraft.trim().toLowerCase()] : form.tags,
      ingredients: form.ingredients.filter((r) => r.name.trim()),
    };
    setSaving(true);
    try {
      const saved = id ? await api.updateRecipe(id, payload) : await api.createRecipe(payload);
      if (photo.kind === "new") await api.putPhoto(saved.id, photo.blob);
      else if (photo.kind === "remove" && saved.photoVersion) await api.deletePhoto(saved.id);
      go(href.recipe(saved.id));
    } catch (err) {
      setError(errorText(t, err));
      setSaving(false);
    }
  }

  return (
    <form className="page editor" onSubmit={save}>
      <h1>{id ? t.editor.editTitle : t.editor.newTitle}</h1>
      <ErrorNote error={error} />

      <label className="field">
        <span>{t.editor.name}</span>
        <input className="title-input" required value={form.title} onChange={(e) => set("title", e.target.value)} placeholder={t.editor.namePh} autoFocus={!id} dir={autoDir(form.title)} />
      </label>
      <label className="field">
        <span>{t.editor.description}</span>
        <input value={form.description} onChange={(e) => set("description", e.target.value)} placeholder={t.editor.descriptionPh} dir={autoDir(form.description)} />
      </label>

      <div className="field photo-field">
        <span>{t.editor.photo}</span>
        <div className="photo-slot">
          {(photo.kind === "saved" || photo.kind === "new") && (
            <img
              className="snapshot"
              src={photo.kind === "new" ? photo.preview : photoUrl(id!, photo.version)}
              alt={t.editor.photoAlt(form.title)}
            />
          )}
          <div className="photo-tools">
            <label className={shrinking ? "btn disabled" : "btn"}>
              <CameraIcon />
              {shrinking ? t.editor.photoWorking : photo.kind === "saved" || photo.kind === "new" ? t.editor.photoReplace : t.editor.photoAdd}
              <input
                type="file"
                accept="image/*"
                className="visually-hidden"
                disabled={shrinking}
                onChange={(e) => {
                  void pickPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {(photo.kind === "saved" || photo.kind === "new") && (
              <button type="button" className="btn btn-quiet" onClick={() => setPhoto(id ? { kind: "remove" } : { kind: "none" })}>
                <TrashIcon />{t.editor.photoRemove}
              </button>
            )}
            <p className="hint">{t.editor.photoHint}</p>
          </div>
        </div>
      </div>

      <div className="field-row">
        <label className="field">
          <span>{t.editor.serves}</span>
          <input type="number" min={0} inputMode="numeric" value={form.servings ?? ""} onChange={(e) => set("servings", numOrNull(e.target.value))} />
        </label>
        <label className="field">
          <span>{t.editor.prep}</span>
          <input type="number" min={0} inputMode="numeric" value={form.prepMin ?? ""} onChange={(e) => set("prepMin", numOrNull(e.target.value))} />
        </label>
        <label className="field">
          <span>{t.editor.cook}</span>
          <input type="number" min={0} inputMode="numeric" value={form.cookMin ?? ""} onChange={(e) => set("cookMin", numOrNull(e.target.value))} />
        </label>
      </div>

      <fieldset className="field">
        <legend>{t.editor.tags}</legend>
        <div className="tag-input">
          {form.tags.map((tag) => (
            <button key={tag} type="button" className="chip" onClick={() => set("tags", form.tags.filter((x) => x !== tag))} aria-label={t.editor.removeTag(tag)}>
              <bdi>{tag}</bdi> <XIcon />
            </button>
          ))}
          <input
            list="tag-options"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={onTagKey}
            onBlur={() => tagDraft.trim() && addTag(tagDraft)}
            placeholder={form.tags.length ? t.editor.tagsMore : t.editor.tagsPh}
            aria-label={t.editor.addTag}
            dir={autoDir(tagDraft)}
          />
          <datalist id="tag-options">
            {allTags.filter((tag) => !form.tags.includes(tag.name)).map((tag) => <option key={tag.name} value={tag.name} />)}
          </datalist>
        </div>
      </fieldset>

      <fieldset className="field ingredient-editor">
        <legend>{t.editor.ingredients}</legend>
        <p className="hint">
          {t.editor.ingredientsHint}
        </p>
        <datalist id="ingredient-options">
          {allIngredients.map((i) => <option key={i.id} value={i.name} />)}
        </datalist>
        <div className="ing-grid" role="table" aria-label={t.editor.ingredients}>
          <div className="ing-row ing-headrow" role="row">
            <span role="columnheader">{t.editor.amount}</span>
            <span role="columnheader">{t.editor.unit}</span>
            <span role="columnheader">{t.editor.ingredient}</span>
            <span role="columnheader">{t.editor.note}</span>
            <span role="columnheader">{t.editor.optional}</span>
            <span />
          </div>
          {form.ingredients.map((r, i) => (
            <div className="ing-row" role="row" key={i}>
              <input aria-label={t.editor.amount} dir="ltr" value={r.quantity} onChange={(e) => setRow(i, { quantity: e.target.value })} placeholder={!id && i === 0 ? t.editor.amountPh : undefined} />
              <input aria-label={t.editor.unit} dir={autoDir(r.unit)} value={r.unit} onChange={(e) => setRow(i, { unit: e.target.value })} placeholder={!id && i === 0 ? t.editor.unitPh : undefined} />
              <input
                aria-label={t.editor.ingredient}
                dir={autoDir(r.name)}
                list="ingredient-options"
                value={r.name}
                onChange={(e) => {
                  // Typing in the last row adds a fresh empty row below it.
                  const rows = form.ingredients.map((x, n) => (n === i ? { ...x, name: e.target.value } : x));
                  set("ingredients", i === rows.length - 1 && e.target.value ? [...rows, blankRow()] : rows);
                }}
                placeholder={!id && i === 0 ? t.editor.ingredientPh : undefined}
              />
              <input aria-label={t.editor.note} dir={autoDir(r.note)} value={r.note} onChange={(e) => setRow(i, { note: e.target.value })} placeholder={!id && i === 0 ? t.editor.notePh : undefined} />
              <label className="opt">
                <input type="checkbox" checked={r.optional} onChange={(e) => setRow(i, { optional: e.target.checked })} />
                <span className="opt-label">{t.editor.optional}</span>
              </label>
              <span className="row-tools">
                <button type="button" className="icon" onClick={() => moveRow(i, -1)} aria-label={t.editor.moveUp} disabled={i === 0}><UpIcon /></button>
                <button type="button" className="icon" onClick={() => moveRow(i, 1)} aria-label={t.editor.moveDown} disabled={i === form.ingredients.length - 1}><DownIcon /></button>
                <button type="button" className="icon" onClick={() => removeRow(i)} aria-label={t.editor.remove}><XIcon /></button>
              </span>
            </div>
          ))}
        </div>
        <div className="row-actions">
          <button type="button" className="btn btn-quiet" onClick={() => set("ingredients", [...form.ingredients, blankRow()])}><PlusIcon />{t.editor.addIngredient}</button>
          <button type="button" className="btn btn-quiet" onClick={() => setPaste(paste === null ? "" : null)} aria-expanded={paste !== null}>
            {t.editor.paste}
          </button>
        </div>
        {paste !== null && (
          <div className="paste">
            <label className="field">
              <span>{t.editor.pasteLabel}</span>
              <textarea rows={6} value={paste} onChange={(e) => setPaste(e.target.value)} autoFocus dir={autoDir(paste)} />
            </label>
            <button type="button" className="btn" onClick={applyPaste} disabled={!paste.trim()}>{t.editor.pasteAdd}</button>
          </div>
        )}
      </fieldset>

      <label className="field">
        <span>{t.editor.method}</span>
        <textarea rows={10} value={form.instructions} onChange={(e) => set("instructions", e.target.value)} placeholder={t.editor.methodPh} dir={autoDir(form.instructions)} />
      </label>

      <label className="field">
        <span>{t.editor.source}</span>
        <input type="url" value={form.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} placeholder="https://…" dir="ltr" />
      </label>

      <div className="actions sticky-actions">
        <button type="submit" className="btn btn-primary" disabled={saving || shrinking}>{saving ? t.editor.saving : id ? t.editor.saveChanges : t.editor.save}</button>
        <a className="btn btn-quiet" href={id ? href.recipe(id) : href.recipes()}>{t.editor.cancel}</a>
      </div>
    </form>
  );
}
