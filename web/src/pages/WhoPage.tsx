import { useEffect, useState, type FormEvent } from "react";
import type { PersonSummary } from "../../../shared/types.ts";
import { api } from "../api.ts";
import { errorText, useT } from "../i18n.tsx";
import { usePerson } from "../progress.tsx";
import { go, href } from "../router.ts";
import { ErrorNote } from "../components/bits.tsx";
import { CheckIcon, PencilIcon, PlusIcon, TrashIcon } from "../components/icons.tsx";

/** Who's using this device: pick yourself, add someone, or tidy the household's names. */
export function WhoPage() {
  const t = useT();
  const { personId, choose, forget } = usePerson();
  const [people, setPeople] = useState<PersonSummary[] | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => api.people().then(setPeople).catch((e) => setError(errorText(t, e)));
  useEffect(() => void load(), []);

  function pick(p: PersonSummary) {
    choose(p);
    if (location.hash.startsWith(href.who())) go(href.today());
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const p = await api.addPerson(name);
      setName("");
      // On a device that hasn't picked anyone yet, the first name typed is whoever is holding it.
      if (personId === null) choose(p);
      else await load();
    } catch (err) {
      setError(errorText(t, err));
    }
  }

  async function rename(p: PersonSummary, next: string) {
    if (!next.trim() || next.trim() === p.name) return;
    try {
      await api.renamePerson(p.id, next);
      await load();
    } catch (err) {
      setError(errorText(t, err));
    }
  }

  async function remove(p: PersonSummary) {
    if (!confirm(t.people.confirmRemove(p.name))) return;
    try {
      await api.deletePerson(p.id);
      if (p.id === personId) forget();
      await load();
    } catch (err) {
      setError(errorText(t, err));
    }
  }

  const empty = people !== null && people.length === 0;

  return (
    <section className="page who">
      <header className="who-head">
        <h1>{t.people.title}</h1>
        <p className="hint">{empty ? t.people.firstHint : t.people.hint}</p>
      </header>
      <ErrorNote error={error} />

      {people && people.length > 0 && !editing && (
        <ul className="signs people-signs">
          {people.map((p) => (
            <li key={p.id}>
              <button type="button" className="sign person-sign" aria-pressed={p.id === personId} onClick={() => pick(p)}>
                {p.id === personId && <CheckIcon />}
                <span dir="auto">{p.name}</span>
                <small>{t.people.level(p.level)}</small>
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && people && (
        <ul className="people-admin">
          {people.map((p) => (
            <li key={p.id}>
              <PencilIcon />
              <input
                aria-label={t.people.rename(p.name)}
                defaultValue={p.name}
                dir="auto"
                maxLength={40}
                onBlur={(e) => void rename(p, e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              />
              {p.id === personId && <span className="hint">{t.people.you}</span>}
              <button type="button" className="btn btn-quiet" aria-label={t.people.remove(p.name)} onClick={() => remove(p)}>
                <TrashIcon />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="who-tools">
        <form className="add-person" onSubmit={add}>
          <label htmlFor="new-person">{t.people.addLabel}</label>
          <div>
            <input id="new-person" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.people.addPlaceholder} maxLength={40} dir={name ? "auto" : undefined} />
            <button type="submit" className="btn btn-primary" disabled={!name.trim()}><PlusIcon />{t.people.add}</button>
          </div>
        </form>
        {people && people.length > 0 && (
          <button type="button" className="linkish" onClick={() => setEditing(!editing)}>
            {editing ? t.people.doneManaging : t.people.manage}
          </button>
        )}
      </div>
    </section>
  );
}
