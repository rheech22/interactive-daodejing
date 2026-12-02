import chapterOneCorpus from "../data/chapter-one.json";
import chapterTwoCorpus from "../data/chapter-two.json";
import chapterThreeCorpus from "../data/chapter-three.json";
import chapterFourCorpus from "../data/chapter-four.json";
import chapterFiveCorpus from "../data/chapter-five.json";
import chapterSixCorpus from "../data/chapter-six.json";
import chapterSevenCorpus from "../data/chapter-seven.json";
import chapterEightCorpus from "../data/chapter-eight.json";
import chapterNineCorpus from "../data/chapter-nine.json";
import chapterTenCorpus from "../data/chapter-ten.json";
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
  buildChapter(
    3,
    "도덕경 제3장 · 不尚賢",
    "어진 사람을 떠받들고 희귀한 것을 귀하게 여길 때 생기는 다툼을 살펴봐요.",
    chapterThreeCorpus,
  ),
  buildChapter(
    4,
    "도덕경 제4장 · 道沖而用之或不盈",
    "비어도 다함이 없는 도와 날카로움·빛을 누그러뜨리는 모습을 살펴봐요.",
    chapterFourCorpus,
  ),
  buildChapter(
    5,
    "도덕경 제5장 · 天地不仁",
    "천지와 성인의 인, 풀로 만든 개와 풀무의 비유를 함께 읽어요.",
    chapterFiveCorpus,
  ),
  buildChapter(
    6,
    "도덕경 제6장 · 谷神不死",
    "골짜기의 신과 만물을 낳는 문으로 도의 작용을 살펴봐요.",
    chapterSixCorpus,
  ),
  buildChapter(
    7,
    "도덕경 제7장 · 天長地久",
    "천지가 오래가는 이유와 몸을 뒤로 두는 성인의 역설을 읽어요.",
    chapterSevenCorpus,
  ),
  buildChapter(
    8,
    "도덕경 제8장 · 上善若水",
    "물의 이로움과 낮은 곳, 다투지 않는 태도를 살펴봐요.",
    chapterEightCorpus,
  ),
  buildChapter(
    9,
    "도덕경 제9장 · 持而盈之",
    "넘치게 채우거나 지나치게 벼리는 일을 멈추고 물러날 때를 살펴봐요.",
    chapterNineCorpus,
  ),
  buildChapter(
    10,
    "도덕경 제10장 · 載營魄抱一",
    "몸과 기운에서 다스림까지 이어지는 물음과 그윽한 덕을 살펴봐요.",
    chapterTenCorpus,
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
