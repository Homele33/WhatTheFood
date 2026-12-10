import { useEffect } from "react";
import { href, useRoute } from "./router.ts";
import { useI18n } from "./i18n.tsx";
import { RecipesPage } from "./pages/RecipesPage.tsx";
import { CookPage } from "./pages/CookPage.tsx";
import { RecipePage } from "./pages/RecipePage.tsx";
import { EditorPage } from "./pages/EditorPage.tsx";
import { IngredientsPage } from "./pages/IngredientsPage.tsx";
import { PlusIcon } from "./components/icons.tsx";

export function App() {
  const route = useRoute();
  const { t, setLang } = useI18n();
  const section = route.name === "cook" || route.name === "ingredients" ? "cook" : route.name === "new" ? "new" : "recipes";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name, "id" in route ? route.id : 0]);

  return (
    <>
      <header className="topbar">
        <a className="wordmark" href={href.recipes()} aria-label={t.nav.home} dir="ltr">
          What<span>the</span>Food
        </a>
        <nav className="mainnav" aria-label={t.nav.label}>
          <a href={href.recipes()} aria-current={section === "recipes" ? "page" : undefined}>{t.nav.recipes}</a>
          <a href={href.cook()} aria-current={section === "cook" ? "page" : undefined}>{t.nav.cook}</a>
          <a className="nav-new" href={href.new()} aria-current={section === "new" ? "page" : undefined}><PlusIcon />{t.nav.new}</a>
        </nav>
        <button
          type="button"
          className="lang-switch"
          lang={t.switchLang}
          aria-label={t.switchLabel}
          onClick={() => setLang(t.switchLang)}
        >
          {t.switchTo}
        </button>
      </header>
      <main>
        {route.name === "recipes" && <RecipesPage initialQ={route.q} initialTags={route.tags} />}
        {route.name === "cook" && <CookPage />}
        {route.name === "ingredients" && <IngredientsPage />}
        {route.name === "recipe" && <RecipePage key={route.id} id={route.id} />}
        {route.name === "edit" && <EditorPage key={`e${route.id}`} id={route.id} />}
        {route.name === "new" && <EditorPage key="new" />}
        {route.name === "notFound" && (
          <section className="empty">
            <h1>{t.notFound.title}</h1>
            <p>{t.notFound.body} <a href={href.recipes()}>{t.notFound.link}</a>.</p>
          </section>
        )}
      </main>
    </>
  );
}
