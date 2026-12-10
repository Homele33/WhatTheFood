import { useEffect } from "react";
import { href, useRoute } from "./router.ts";
import { useI18n } from "./i18n.tsx";
import { RecipesPage } from "./pages/RecipesPage.tsx";
import { CookPage } from "./pages/CookPage.tsx";
import { RecipePage } from "./pages/RecipePage.tsx";
import { EditorPage } from "./pages/EditorPage.tsx";
import { IngredientsPage } from "./pages/IngredientsPage.tsx";
import { ListPage } from "./pages/ListPage.tsx";
import { useShoppingList } from "./useShoppingList.ts";
import { CookModePage } from "./pages/CookModePage.tsx";
import { TimerTray } from "./timers.tsx";
import { PlusIcon } from "./components/icons.tsx";

export function App() {
  const route = useRoute();
  const { t, setLang } = useI18n();
  const section = route.name === "cook" || route.name === "ingredients" ? "cook" : route.name === "new" || route.name === "list" ? route.name : "recipes";
  const [list] = useShoppingList();
  const toBuy = list?.filter((i) => !i.checked).length ?? 0;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name, "id" in route ? route.id : 0]);

  return (
    <>
      {route.name !== "cookMode" && <header className="topbar">
        <a className="wordmark" href={href.recipes()} aria-label={t.nav.home} dir="ltr">
          What<span>the</span>Food
        </a>
        <nav className="mainnav" aria-label={t.nav.label}>
          <a href={href.recipes()} aria-current={section === "recipes" ? "page" : undefined}>{t.nav.recipes}</a>
          <a href={href.cook()} aria-current={section === "cook" ? "page" : undefined}>{t.nav.cook}</a>
          <a href={href.list()} aria-current={section === "list" ? "page" : undefined}>
            {t.nav.list}
            {toBuy > 0 && <b key={toBuy} className="nav-count" aria-label={t.nav.listCount(toBuy)}>{toBuy}</b>}
          </a>
          <a className="nav-new" href={href.new()} aria-current={section === "new" ? "page" : undefined}><PlusIcon /><span className="nav-new-label">{t.nav.new}</span></a>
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
      </header>}
      <main className={route.name === "cookMode" ? "main-cookmode" : undefined}>
        {route.name === "recipes" && <RecipesPage initialQ={route.q} initialTags={route.tags} />}
        {route.name === "cook" && <CookPage />}
        {route.name === "ingredients" && <IngredientsPage />}
        {route.name === "list" && <ListPage />}
        {route.name === "recipe" && <RecipePage key={route.id} id={route.id} initialScale={route.x} />}
        {route.name === "cookMode" && <CookModePage key={`c${route.id}`} id={route.id} scale={route.x} />}
        {route.name === "edit" && <EditorPage key={`e${route.id}`} id={route.id} />}
        {route.name === "new" && <EditorPage key="new" />}
        {route.name === "notFound" && (
          <section className="empty">
            <h1>{t.notFound.title}</h1>
            <p>{t.notFound.body} <a href={href.recipes()}>{t.notFound.link}</a>.</p>
          </section>
        )}
      </main>
      <TimerTray />
    </>
  );
}
