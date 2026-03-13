import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const storyboardsPath = path.join(root, "src/data/storyboards.json");
const manifestPath = path.join(root, "src/data/figure-manifest.json");

async function main() {
  const storyboards = JSON.parse(await fs.readFile(storyboardsPath, "utf8"));
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));

  const coveredChapters = new Set(
    storyboards.flatMap((storyboard) => storyboard.sourceChapters)
  );

  const uncovered = manifest.filter((figure) => !coveredChapters.has(figure.chapterNumber));

  if (uncovered.length > 0) {
    throw new Error(
      `Found uncovered figures: ${uncovered.map((figure) => figure.id).join(", ")}`
    );
  }

  console.log(`Verified coverage for ${manifest.length} chapter figures.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
