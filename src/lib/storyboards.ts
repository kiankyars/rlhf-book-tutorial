import manifest from "../data/figure-manifest.json";
import rawStoryboards from "../data/storyboards.json";

export interface FigureEntry {
  id: string;
  alt: string;
  caption: string;
  chapterNumber: number;
  chapterFile: string;
  publicPath: string;
  sourcePath: string;
  order: number;
}

export interface StoryboardSection {
  title: string;
  points: string[];
}

export interface StoryboardQuizItem {
  question: string;
  answer: string;
}

export interface Storyboard {
  slug: string;
  title: string;
  sourceChapters: number[];
  summary: string;
  sections: StoryboardSection[];
  practice: string;
  quiz: StoryboardQuizItem[];
}

export const storyboards = rawStoryboards as Storyboard[];
export const figureManifest = manifest as FigureEntry[];

export function getStoryboard(slug: string) {
  return storyboards.find((storyboard) => storyboard.slug === slug);
}

export function getFiguresForStoryboard(storyboard: Storyboard) {
  return figureManifest
    .filter((figure) => storyboard.sourceChapters.includes(figure.chapterNumber))
    .sort((left, right) => left.chapterNumber - right.chapterNumber || left.order - right.order);
}

export function chapterLabel(chapters: number[]) {
  if (chapters.length === 1) {
    return `Chapter ${chapters[0]}`;
  }

  return `Chapters ${chapters[0]}-${chapters[chapters.length - 1]}`;
}

export function splitFigures(figures: FigureEntry[], sectionCount: number) {
  if (sectionCount === 0 || figures.length === 0) {
    return Array.from({ length: sectionCount }, () => [] as FigureEntry[]);
  }

  const groups: FigureEntry[][] = [];
  let cursor = 0;

  for (let index = 0; index < sectionCount; index += 1) {
    const remainingSections = sectionCount - index;
    const remainingFigures = figures.length - cursor;
    const size = Math.ceil(remainingFigures / remainingSections);
    groups.push(figures.slice(cursor, cursor + size));
    cursor += size;
  }

  return groups;
}
