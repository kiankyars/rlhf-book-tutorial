import fs from "node:fs/promises";
import path from "node:path";

const storyboardsPath = path.join(process.cwd(), "src/data/storyboards.json");

async function main() {
  const storyboards = JSON.parse(await fs.readFile(storyboardsPath, "utf8"));

  if (!Array.isArray(storyboards) || storyboards.length === 0) {
    throw new Error("Storyboards dataset is empty.");
  }

  for (const storyboard of storyboards) {
    if (!storyboard.slug || !storyboard.title || !storyboard.summary) {
      throw new Error(`Storyboard is missing required top-level fields: ${JSON.stringify(storyboard)}`);
    }

    if (!Array.isArray(storyboard.sections) || storyboard.sections.length === 0) {
      throw new Error(`Storyboard ${storyboard.slug} has no sections.`);
    }

    if (!Array.isArray(storyboard.quiz) || storyboard.quiz.length !== 5) {
      throw new Error(`Storyboard ${storyboard.slug} must have exactly 5 quiz items.`);
    }

    for (const section of storyboard.sections) {
      if (!section.title || !Array.isArray(section.points) || section.points.length === 0) {
        throw new Error(`Storyboard ${storyboard.slug} has an invalid section.`);
      }
    }
  }

  console.log(`Validated ${storyboards.length} storyboard pages.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
