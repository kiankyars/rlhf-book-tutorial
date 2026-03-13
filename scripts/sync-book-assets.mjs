import fs from "node:fs/promises";
import path from "node:path";

const rootDir = process.cwd();
const sourceRoot = path.resolve(rootDir, "../rlhf-book");
const chaptersDir = path.join(sourceRoot, "book/chapters");
const imagesDir = path.join(sourceRoot, "book/images");
const publicDir = path.join(rootDir, "public/book-images");
const manifestPath = path.join(rootDir, "src/data/figure-manifest.json");

const chapterFilePattern = /^(\d{2})-.*\.md$/;
const imagePattern = /!\[(.*?)\]\((images\/[^)]+)\)(\{#[^}]+\})?/g;

function figureIdFromTag(tag, fallbackName) {
  if (!tag) {
    return fallbackName;
  }

  const match = tag.match(/\{#([^}\s]+)/);
  return match ? match[1] : fallbackName;
}

async function ensureDir(directory) {
  await fs.mkdir(directory, { recursive: true });
}

async function main() {
  await ensureDir(publicDir);

  const files = (await fs.readdir(chaptersDir))
    .filter((file) => chapterFilePattern.test(file))
    .sort();

  const manifest = [];
  const copied = new Set();

  for (const file of files) {
    const match = file.match(chapterFilePattern);
    if (!match) {
      continue;
    }

    const chapterNumber = Number(match[1]);
    const text = await fs.readFile(path.join(chaptersDir, file), "utf8");
    const lines = text.split("\n");
    let order = 0;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("<!--")) {
        continue;
      }

      for (const imageMatch of trimmed.matchAll(imagePattern)) {
        const alt = imageMatch[1].replace(/\s+/g, " ").trim();
        const relativeSource = imageMatch[2];
        const tag = imageMatch[3];
        const sourcePath = path.join(sourceRoot, "book", relativeSource);
        const fileName = path.basename(relativeSource);
        const publicPath = `/book-images/${fileName}`;
        const fallbackId = fileName.replace(path.extname(fileName), "");

        if (!copied.has(fileName)) {
          await fs.copyFile(sourcePath, path.join(publicDir, fileName));
          copied.add(fileName);
        }

        manifest.push({
          id: figureIdFromTag(tag, fallbackId),
          alt,
          caption: alt,
          chapterNumber,
          chapterFile: file,
          sourcePath: relativeSource,
          publicPath,
          order
        });
        order += 1;
      }
    }
  }

  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Synced ${copied.size} images and wrote ${manifest.length} figure entries.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
