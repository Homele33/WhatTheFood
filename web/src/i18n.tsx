import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "he" | "en";
const LANG_KEY = "wtf.lang";

const en = {
  dir: "ltr" as "ltr" | "rtl",
  switchTo: "עברית",
  switchLang: "he" as Lang,
  switchLabel: "החלפה לעברית",

  nav: {
    label: "Main", recipes: "Recipes", cook: "What can I cook?", list: "List", new: "New recipe", home: "WhatTheFood, all recipes",
    listCount: (n: number) => `${n} to buy`,
  },
  notFound: { title: "Nothing here", body: "That page doesn't exist.", link: "Go to your recipes" },

  time: (min: number) => {
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60), m = min % 60;
    return m ? `${h} h ${m} min` : `${h} h`;
  },

  list: {
    search: "Search recipes",
    searchPlaceholder: "Search by name, ingredient or step…",
    surprise: "Surprise me",
    surpriseTitle: "Open a random recipe from the current list",
    noRandom: "No recipe matches these filters, so there's nothing to pick from.",
    filterByTag: "Filter by tag",
    clearTags: "Clear tags",
    noResults: "No recipes match. Try fewer words or tags.",
    emptyTitle: "Your recipe box is empty",
    emptyLink: "Add your first recipe",
    emptyRest: " and it will show up here.",
    count: (n: number) => `${n} ${n === 1 ? "recipe" : "recipes"}`,
  },

  cook: {
    title: "What do you have?",
    hintStaples: "Tap an ingredient to move it in or out of “always on hand”.",
    hintTap: "Tap the ingredients in your kitchen.",
    ticked: (n: number) => `${n} ticked.`,
    clearAll: "Clear all",
    find: "Find an ingredient…",
    ingredients: "Ingredients",
    noSuchIngredient: "No ingredient by that name.",
    addRecipeFirst: "Add a recipe to see its ingredients here.",
    staples: "Always on hand",
    staplesHint: "These count as owned in every match.",
    edit: "Edit",
    done: "Done",
    manage: "Fix names",
    slider: (n: number) => (
      <>Show recipes missing up to <strong>{n}</strong> {n === 1 ? "ingredient" : "ingredients"}</>
    ),
    pickCookable: "Pick one I can cook",
    nothingCookable: "Nothing is fully cookable yet. Tick more ingredients.",
    cookNow: "Cook now",
    cookNowEmpty: "Nothing yet — every recipe needs something you haven't ticked.",
    almost: "Almost there",
    almostEmpty: (n: number) => `No recipe is within ${n} ${n === 1 ? "ingredient" : "ingredients"}.`,
    buy: "Buy",
    copyList: "Copy list",
    copied: "Copied",
    addToList: "Add to list",
    onList: "On the list",
    coverage: (have: number, req: number) => `You have ${have} of ${req} ingredients`,
  },


  ingredientsAdmin: {
    title: "Ingredients",
    hint: "Fix spelling and merge duplicates, so every recipe that uses an ingredient matches the same tick.",
    back: "Back to what can I cook",
    find: "Find an ingredient…",
    none: "No ingredient by that name.",
    recipes: (n: number) => (n === 0 ? "in your kitchen only" : n === 1 ? "1 recipe" : `${n} recipes`),
    staple: "always on hand",
    rename: (name: string) => `Rename ${name}`,
    save: "Save",
    cancel: "Cancel",
    mergeMode: "Merge duplicates",
    mergeHint: "Tick the names that mean the same thing.",
    done: "Done",
    keep: "Keep the name",
    merge: (n: number) => `Merge ${n}`,
    merged: (name: string) => `Merged into ${name}.`,
    clash: (name: string) => `There's already an ingredient called “${name}”. Merge into it?`,
    mergeInto: "Merge",
  },

  shop: {
    title: "Shopping list",
    hint: "Tick things off as you buy them: anything a recipe uses goes straight into What can I cook?",
    addLabel: "Add to the list",
    addPh: "Add something…",
    add: "Add",
    empty: "Nothing to buy.",
    emptyMore: "Add what's missing from ",
    emptyLink: "What can I cook?",
    forRecipe: (title: string) => `for ${title}`,
    remove: (name: string) => `Remove ${name}`,
    bought: "Bought",
    clearBought: "Clear bought",
    share: "Share list",
    copied: "Copied",
    shareTitle: "Shopping list",
  },

  timers: {
    label: "Timers",
    start: (label: string) => `Start a ${label} timer`,
    done: "Done!",
    addMinute: "Add a minute",
    cancel: "Stop timer",
    dismiss: "Dismiss",
  },

  cookMode: {
    exit: "Exit",
    steps: "Steps",
    stepOf: (n: number, of: number) => `Step ${n} of ${of}`,
    prev: "Back",
    next: "Next",
    finish: "Finish",
    done: "That's everything. Enjoy!",
    backToRecipe: "Back to the recipe",
    wakeOn: "The screen stays on while you cook.",
    wakeOff: "Tap anywhere to keep the screen on.",
    close: "Close",
    tickHint: "Tick ingredients off as they go in.",
  },
  recipe: {
    gone: "This recipe doesn't exist anymore.",
    back: "Back to recipes",
    serves: (n: number) => `Serves ${n}`,
    fewer: "Fewer servings",
    more: "More servings",
    scaleBy: "Scale the amounts",
    scaled: "Amounts are scaled. Numbers inside the steps aren't.",
    unscale: "Back to the original",
    prep: (n: number) => `${n} min prep`,
    cookTime: (n: number) => `${n} min cooking`,
    edit: "Edit",
    startCooking: "Start cooking",
    delete: "Delete",
    confirmDelete: (title: string) => `Delete “${title}”? This can't be undone.`,
    source: "Original source",
    ingredients: "Ingredients",
    missing: (names: string[]) => `You're missing ${names.length}: ${names.join(", ")}.`,
    haveAll: "You have everything you need.",
    addMissing: "Add to shopping list",
    onList: "On the shopping list",
    have: "You have this",
    need: "You need this",
    optionalMark: "Optional",
    optional: "(optional)",
    method: "Method",
    noSteps: "No steps written yet.",
    addSteps: "Add them",
  },

  editor: {
    newTitle: "New recipe",
    editTitle: "Edit recipe",
    name: "Name",
    namePh: "e.g. Lemon garlic chicken",
    description: "Short description",
    descriptionPh: "What makes it good, when you'd make it",
    serves: "Serves",
    prep: "Prep (min)",
    cook: "Cooking (min)",
    tags: "Tags",
    tagsPh: "dinner, quick, vegetarian…",
    tagsMore: "Add another",
    addTag: "Add a tag",
    removeTag: (t: string) => `Remove tag ${t}`,
    ingredients: "Ingredients",
    ingredientsHint: "Pick existing names from the suggestions so matching works across recipes. Optional ingredients never count as missing.",
    amount: "Amount",
    unit: "Unit",
    ingredient: "Ingredient",
    note: "Note",
    optional: "Optional",
    amountPh: "200",
    unitPh: "g",
    ingredientPh: "spaghetti",
    notePh: "finely chopped",
    moveUp: "Move up",
    moveDown: "Move down",
    remove: "Remove ingredient",
    addIngredient: "Add ingredient",
    paste: "Paste a list",
    pasteLabel: "One ingredient per line, like “200 g spaghetti” or “2 cloves garlic, sliced”",
    pasteAdd: "Add these ingredients",
    method: "Method",
    methodPh: "One step per line.\nBoil the pasta in salted water.\nMeanwhile, fry the garlic…",
    source: "Source link",
    photo: "Photo",
    photoAdd: "Add a photo",
    photoReplace: "Replace photo",
    photoRemove: "Remove photo",
    photoWorking: "Shrinking the photo…",
    photoHint: "Optional. Take one with your phone or pick one from your gallery.",
    photoAlt: (title: string) => `Photo of ${title || "the dish"}`,
    save: "Save recipe",
    saveChanges: "Save changes",
    saving: "Saving…",
    cancel: "Cancel",
  },

  errors: {
    not_found: "That recipe or ingredient doesn't exist anymore.",
    title_required: "Give the recipe a name.",
    name_required: "An ingredient needs a name.",
    ingredient_exists: "There's already an ingredient with that name.",
    invalid_json: "The app sent a request the server couldn't read. Reload the page and try again.",
    server_error: "The server hit an error. Try again; if it keeps happening, check the terminal running it.",
    bad_pantry: "Couldn't save your ingredients. Reload the page and try again.",
    no_match: "No recipe matches.",
    merge_needs_two: "Pick at least two ingredients to merge.",
    bad_list: "Couldn't update the shopping list. Reload the page and try again.",
    bad_photo: "That file isn't a photo the app can use. Try a JPEG from your camera or gallery.",
    photo_too_big: "That photo is too large even after shrinking. Try another one.",
    photo_unreadable: "Couldn't open that photo. Try a different one (JPEG or PNG).",
    network: "Can't reach the WhatTheFood server. Check that it's running.",
  } as Record<string, string>,
};

export type Dict = typeof en;

const he: Dict = {
  dir: "rtl",
  switchTo: "English",
  switchLang: "en",
  switchLabel: "Switch to English",

  nav: {
    label: "ניווט ראשי", recipes: "מתכונים", cook: "מה אפשר לבשל?", list: "לקנות", new: "מתכון חדש", home: "WhatTheFood, כל המתכונים",
    listCount: (n: number) => (n === 1 ? "דבר אחד לקנות" : `${n} דברים לקנות`),
  },
  notFound: { title: "אין כאן כלום", body: "הדף הזה לא קיים.", link: "חזרה למתכונים" },

  time: (min: number) => {
    if (min < 60) return `${min} דק׳`;
    const h = Math.floor(min / 60), m = min % 60;
    const hours = h === 1 ? "שעה" : h === 2 ? "שעתיים" : `${h} שעות`;
    return m ? `${hours} ו-${m} דק׳` : hours;
  },

  list: {
    search: "חיפוש מתכונים",
    searchPlaceholder: "חיפוש לפי שם, מצרך או שלב…",
    surprise: "תפתיעו אותי",
    surpriseTitle: "פתיחת מתכון אקראי מהרשימה הנוכחית",
    noRandom: "אין מתכון שמתאים לסינון הזה, אז אין מה להגריל.",
    filterByTag: "סינון לפי תגית",
    clearTags: "ניקוי תגיות",
    noResults: "לא נמצאו מתכונים. נסו פחות מילים או תגיות.",
    emptyTitle: "קופסת המתכונים ריקה",
    emptyLink: "הוסיפו את המתכון הראשון",
    emptyRest: " והוא יופיע כאן.",
    count: (n: number) => (n === 1 ? "מתכון אחד" : `${n} מתכונים`),
  },

  cook: {
    title: "מה יש לכם?",
    hintStaples: "לחיצה על מצרך מכניסה אותו ל״תמיד בבית״ או מוציאה אותו משם.",
    hintTap: "סמנו את המצרכים שיש לכם במטבח.",
    ticked: (n: number) => (n === 1 ? "סומן מצרך אחד." : `סומנו ${n} מצרכים.`),
    clearAll: "ניקוי הכל",
    find: "חיפוש מצרך…",
    ingredients: "מצרכים",
    noSuchIngredient: "אין מצרך בשם הזה.",
    addRecipeFirst: "הוסיפו מתכון כדי לראות כאן את המצרכים שלו.",
    staples: "תמיד בבית",
    staplesHint: "המצרכים האלה נחשבים כקיימים בכל התאמה.",
    edit: "עריכה",
    done: "סיום",
    manage: "תיקון שמות",
    slider: (n: number) => (
      <>להציג מתכונים שחסרים בהם עד {n === 1 ? <><strong>מצרך אחד</strong></> : <><strong>{n}</strong> מצרכים</>}</>
    ),
    pickCookable: "הגרלה ממה שאפשר לבשל",
    nothingCookable: "עדיין אין מתכון שיש לכם את כל המצרכים שלו. סמנו עוד מצרכים.",
    cookNow: "אפשר לבשל עכשיו",
    cookNowEmpty: "עדיין אין — בכל מתכון חסר משהו שלא סימנתם.",
    almost: "כמעט",
    almostEmpty: (n: number) => (n === 1 ? "אין מתכון שחסר בו רק מצרך אחד." : `אין מתכון שחסרים בו עד ${n} מצרכים.`),
    buy: "לקנות",
    copyList: "העתקת הרשימה",
    copied: "הועתק",
    addToList: "הוספה לרשימה",
    onList: "ברשימה",
    coverage: (have: number, req: number) => `יש לכם ${have} מתוך ${req} מצרכים`,
  },


  ingredientsAdmin: {
    title: "מצרכים",
    hint: "כאן מתקנים שמות וממזגים כפילויות, כדי שכל מתכון עם אותו מצרך יתאים לאותו סימון.",
    back: "חזרה למה אפשר לבשל",
    find: "חיפוש מצרך…",
    none: "אין מצרך בשם הזה.",
    recipes: (n: number) => (n === 0 ? "רק במטבח" : n === 1 ? "מתכון אחד" : `${n} מתכונים`),
    staple: "תמיד בבית",
    rename: (name: string) => `שינוי השם ${name}`,
    save: "שמירה",
    cancel: "ביטול",
    mergeMode: "מיזוג כפילויות",
    mergeHint: "סמנו את השמות שמתכוונים לאותו דבר.",
    done: "סיום",
    keep: "השם שנשאר",
    merge: (n: number) => `מיזוג ${n}`,
    merged: (name: string) => `מוזג לתוך ${name}.`,
    clash: (name: string) => `כבר יש מצרך בשם ״${name}״. למזג לתוכו?`,
    mergeInto: "מיזוג",
  },

  shop: {
    title: "לקנות בשוק",
    hint: "סמנו מה שקניתם: כל מצרך של מתכון נכנס ישר ל״מה אפשר לבשל?״.",
    addLabel: "הוספה לרשימה",
    addPh: "להוסיף משהו…",
    add: "הוספה",
    empty: "אין מה לקנות.",
    emptyMore: "מוסיפים לכאן את מה שחסר בעמוד ",
    emptyLink: "מה אפשר לבשל?",
    forRecipe: (title: string) => `בשביל ${title}`,
    remove: (name: string) => `הסרת ${name}`,
    bought: "נקנה",
    clearBought: "ניקוי מה שנקנה",
    share: "שיתוף הרשימה",
    copied: "הועתק",
    shareTitle: "רשימת קניות",
  },

  timers: {
    label: "טיימרים",
    start: (label: string) => `הפעלת טיימר: ${label}`,
    done: "מוכן!",
    addMinute: "עוד דקה",
    cancel: "עצירת הטיימר",
    dismiss: "סגירה",
  },

  cookMode: {
    exit: "יציאה",
    steps: "שלבים",
    stepOf: (n: number, of: number) => `שלב ${n} מתוך ${of}`,
    prev: "הקודם",
    next: "הבא",
    finish: "סיום",
    done: "זהו, סיימתם. בתאבון!",
    backToRecipe: "חזרה למתכון",
    wakeOn: "המסך יישאר דלוק בזמן הבישול.",
    wakeOff: "לחיצה בכל מקום תשאיר את המסך דלוק.",
    close: "סגירה",
    tickHint: "סמנו כל מצרך שנכנס לסיר.",
  },
  recipe: {
    gone: "המתכון הזה כבר לא קיים.",
    back: "חזרה למתכונים",
    serves: (n: number) => (n === 1 ? "מנה אחת" : `${n} מנות`),
    fewer: "פחות מנות",
    more: "יותר מנות",
    scaleBy: "שינוי הכמויות",
    scaled: "הכמויות הותאמו. מספרים בתוך השלבים לא משתנים.",
    unscale: "חזרה למקור",
    prep: (n: number) => `${n} דק׳ הכנה`,
    cookTime: (n: number) => `${n} דק׳ בישול`,
    edit: "עריכה",
    startCooking: "מתחילים לבשל",
    delete: "מחיקה",
    confirmDelete: (title: string) => `למחוק את ״${title}״? אי אפשר לבטל את זה.`,
    source: "המקור",
    ingredients: "מצרכים",
    missing: (names: string[]) =>
      names.length === 1 ? `חסר לכם: ${names[0]}.` : `חסרים לכם ${names.length}: ${names.join(", ")}.`,
    haveAll: "יש לכם את כל מה שצריך.",
    addMissing: "הוספה לרשימת הקניות",
    onList: "ברשימת הקניות",
    have: "יש לכם",
    need: "חסר",
    optionalMark: "רשות",
    optional: "(רשות)",
    method: "אופן ההכנה",
    noSteps: "עוד לא נכתבו שלבים.",
    addSteps: "להוספה",
  },

  editor: {
    newTitle: "מתכון חדש",
    editTitle: "עריכת מתכון",
    name: "שם",
    namePh: "למשל: עוף בלימון ושום",
    description: "תיאור קצר",
    descriptionPh: "מה טוב בו, מתי מכינים אותו",
    serves: "מנות",
    prep: "הכנה (דק׳)",
    cook: "בישול (דק׳)",
    tags: "תגיות",
    tagsPh: "ערב, מהיר, צמחוני…",
    tagsMore: "עוד תגית",
    addTag: "הוספת תגית",
    removeTag: (t: string) => `הסרת התגית ${t}`,
    ingredients: "מצרכים",
    ingredientsHint: "כדאי לבחור שמות מההצעות, כדי שההתאמה תעבוד בין מתכונים. מצרך רשות אף פעם לא נחשב חסר.",
    amount: "כמות",
    unit: "יחידה",
    ingredient: "מצרך",
    note: "הערה",
    optional: "רשות",
    amountPh: "200",
    unitPh: "גרם",
    ingredientPh: "קמח",
    notePh: "קצוץ דק",
    moveUp: "הזזה למעלה",
    moveDown: "הזזה למטה",
    remove: "הסרת המצרך",
    addIngredient: "הוספת מצרך",
    paste: "הדבקת רשימה",
    pasteLabel: "מצרך אחד בכל שורה, למשל ״200 גרם קמח״ או ״3 שיני שום, כתושות״",
    pasteAdd: "הוספת המצרכים",
    method: "אופן ההכנה",
    methodPh: "שלב אחד בכל שורה.\nמרתיחים מים עם מלח.\nבינתיים מטגנים את השום…",
    source: "קישור למקור",
    photo: "תמונה",
    photoAdd: "הוספת תמונה",
    photoReplace: "החלפת התמונה",
    photoRemove: "הסרת התמונה",
    photoWorking: "מקטינים את התמונה…",
    photoHint: "לא חובה. אפשר לצלם עכשיו בטלפון או לבחור מהגלריה.",
    photoAlt: (title: string) => `תמונה של ${title || "המנה"}`,
    save: "שמירת המתכון",
    saveChanges: "שמירת השינויים",
    saving: "שומר…",
    cancel: "ביטול",
  },

  errors: {
    not_found: "המתכון או המצרך הזה כבר לא קיים.",
    title_required: "צריך לתת למתכון שם.",
    name_required: "למצרך צריך להיות שם.",
    ingredient_exists: "כבר יש מצרך בשם הזה.",
    invalid_json: "השרת לא הצליח לקרוא את הבקשה. רעננו את הדף ונסו שוב.",
    server_error: "קרתה שגיאה בשרת. נסו שוב; אם זה חוזר, בדקו את הטרמינל שבו הוא רץ.",
    bad_pantry: "לא הצלחנו לשמור את המצרכים. רעננו את הדף ונסו שוב.",
    no_match: "אין מתכון מתאים.",
    merge_needs_two: "צריך לבחור לפחות שני מצרכים למיזוג.",
    bad_list: "לא הצלחנו לעדכן את רשימת הקניות. רעננו את הדף ונסו שוב.",
    bad_photo: "הקובץ הזה לא תמונה שאפשר להשתמש בה. נסו JPEG מהמצלמה או מהגלריה.",
    photo_too_big: "התמונה גדולה מדי גם אחרי הקטנה. נסו תמונה אחרת.",
    photo_unreadable: "לא הצלחנו לפתוח את התמונה. נסו תמונה אחרת (JPEG או PNG).",
    network: "אין חיבור לשרת של WhatTheFood. בדקו שהוא רץ.",
  },
};

const dicts: Record<Lang, Dict> = { he, en };

const initialLang = (): Lang => (localStorage.getItem(LANG_KEY) === "en" ? "en" : "he");

const LangContext = createContext<{ t: Dict; lang: Lang; setLang: (l: Lang) => void }>({
  t: he,
  lang: "he",
  setLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dicts[lang].dir;
  }, [lang]);
  return <LangContext.Provider value={{ t: dicts[lang], lang, setLang }}>{children}</LangContext.Provider>;
}

export const useI18n = () => useContext(LangContext);
export const useT = () => useContext(LangContext).t;

/** A translated message for an error from the API (or a failed fetch). */
export function errorText(t: Dict, err: unknown): string {
  const code = (err as { code?: string })?.code;
  if (code && t.errors[code]) return t.errors[code];
  if (err instanceof TypeError) return t.errors.network;
  return (err as Error)?.message ?? String(err);
}

/**
 * dir for a text field: follow what was typed, but inherit the page direction while empty
 * (dir="auto" on an empty field falls back to LTR, which flips Hebrew placeholders).
 */
export const autoDir = (value: string | null | undefined) => (value ? "auto" : undefined);
