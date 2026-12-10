import { useEffect, useState } from "react";
import type { ShoppingItem } from "../../shared/types.ts";
import { api, LIST_EVENT } from "./api.ts";

/**
 * The shopping list, kept current: every list call anywhere in the app broadcasts the new list,
 * and coming back to the tab refetches it, so two phones on the Wi-Fi stay roughly in step.
 */
export function useShoppingList(onError?: (e: unknown) => void) {
  const [items, setItems] = useState<ShoppingItem[] | null>(null);
  useEffect(() => {
    const refresh = () => void api.list().catch((e) => onError?.(e));
    const onList = (e: Event) => setItems((e as CustomEvent<ShoppingItem[]>).detail);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    addEventListener(LIST_EVENT, onList);
    addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    refresh();
    return () => {
      removeEventListener(LIST_EVENT, onList);
      removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return [items, setItems] as const;
}
