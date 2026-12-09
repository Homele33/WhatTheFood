import type { RecipeSummary } from "../../../shared/types.ts";
import { useT } from "../i18n.tsx";

export function RecipeMeta({ recipe }: { recipe: Pick<RecipeSummary, "prepMin" | "cookMin" | "tags"> }) {
  const t = useT();
  const total = (recipe.prepMin ?? 0) + (recipe.cookMin ?? 0);
  return (
    <p className="meta">
      {total > 0 && <span className="time">{t.time(total)}</span>}
      {recipe.tags.map((tag) => (
        <span key={tag} className="tag" dir="auto">{tag}</span>
      ))}
    </p>
  );
}

/** One dot per required ingredient: filled for ones you have, hollow for ones to buy. */
export function CoverageDots({ have, required }: { have: number; required: number }) {
  const t = useT();
  return (
    <span className="dots" role="img" aria-label={t.cook.coverage(have, required)}>
      {Array.from({ length: required }, (_, i) => (
        <span key={i} className={i < have ? "dot have" : "dot need"} />
      ))}
    </span>
  );
}

export function ErrorNote({ error }: { error: string | null }) {
  return error ? <p className="error" role="alert">{error}</p> : null;
}
