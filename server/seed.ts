import { openDb } from "./db.ts";
import { saveRecipe } from "./repo.ts";
import { SAMPLE_RECIPES } from "./seed-data.ts";

const db = openDb();
const count = Number((db.prepare("SELECT count(*) AS n FROM recipes").get() as { n: number }).n);
if (count > 0 && !process.argv.includes("--force")) {
  console.log(`Database already has ${count} recipes; not seeding. Use "npm run seed -- --force" to add the samples anyway.`);
} else {
  for (const r of SAMPLE_RECIPES) saveRecipe(db, r);
  console.log(`Added ${SAMPLE_RECIPES.length} sample recipes.`);
}
