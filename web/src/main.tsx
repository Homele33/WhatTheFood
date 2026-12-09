import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/gveret-levin";
import "@fontsource-variable/assistant";
import "./styles.css";
import { App } from "./App.tsx";
import { LangProvider } from "./i18n.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LangProvider>
      <App />
    </LangProvider>
  </StrictMode>,
);
