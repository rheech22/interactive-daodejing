import chapterOneCorpus from "../data/chapter-one.json";
import chapterTwoCorpus from "../data/chapter-two.json";
import { chapterCommentaries, type Edition, type Reading } from "../data/commentaries";
import { chapterPhilosophy } from "../data/lenses";

interface ChapterCorpus {
  source: { title: string; url: string };
  lines: string[];
  glosses: Record<string, string[]>;
  overrides: Record<string, string[]>;
}

export interface ChapterData {
  number: number;
  title: string;
  metaTitle: string;
  metaDescription: string;
  source: { title: string; url: string };
  lines: string[];
  rows: string[][];
  glosses: Record<string, string[]>;
  overrides: Record<string, string[]>;
  philosophy: string[];
  editions: readonly Edition[];
  readings: Reading[];
}

function buildChapter(
  number: number,
  metaTitle: string,
  metaDescription: string,
  corpus: ChapterCorpus,
): ChapterData {
  const commentary = chapterCommentaries[number];
  const philosophy = chapterPhilosophy[number];
  if (!commentary || !philosophy) {
    throw new Error(`제${number}장 해설 데이터가 없습니다.`);
  }
  return {
    number,
    title: `제${number}장`,
    metaTitle,
    metaDescription,
    source: corpus.source,
    lines: corpus.lines,
    rows: corpus.lines.map(line => Array.from(line).filter(char => char in corpus.glosses)),
    glosses: corpus.glosses,
    overrides: corpus.overrides,
    philosophy,
    editions: commentary.editions,
    readings: commentary.readings,
  };
}

export const chapters: ChapterData[] = [
  buildChapter(
    1,
    "도덕경 제1장 · 道可道，非常道",
    "도덕경 제1장의 원문과 독음, 우리말 풀이를 읽고 왕필과 하상공의 주석을 비교해요.",
    chapterOneCorpus,
  ),
  buildChapter(
    2,
    "도덕경 제2장 · 天下皆知美之為美",
    "도덕경 제2장의 원문과 독음, 우리말 풀이를 읽고 왕필과 하상공의 주석을 비교해요.",
    chapterTwoCorpus,
  ),
];

const chaptersByNumber = new Map(chapters.map(chapter => [chapter.number, chapter]));

export function getChapter(number: number): ChapterData | undefined {
  return chaptersByNumber.get(number);
}

export function getChapterChar(chapterNumber: number, row: number, position: number): string | undefined {
  return chaptersByNumber.get(chapterNumber)?.rows[row - 1]?.[position - 1];
}

export function parseChapterParam(raw: string): ChapterData | undefined {
  if (!/^[1-9]\d*$/.test(raw)) return undefined;
  return getChapter(Number(raw));
}
