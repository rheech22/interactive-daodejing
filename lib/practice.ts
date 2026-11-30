import { getChapter, type ChapterData } from "./chapters";
import { radicalFamilies } from "../data/radical-families";

export const intervals = [1, 3, 7, 16, 35];

export interface ParsedCardId {
  chapter: number;
  row: number;
  position: number;
}

export function parseCardId(id: string): ParsedCardId | null {
  if (/^[1-9]\d*-[1-9]\d*-[1-9]\d*$/.test(id)) {
    const [chapter, row, position] = id.split("-").map(Number);
    return { chapter, row, position };
  }
  if (/^[1-9]\d*-[1-9]\d*$/.test(id)) {
    const [row, position] = id.split("-").map(Number);
    return { chapter: 1, row, position };
  }
  return null;
}

export function resolveToken(id: string): { chapter: ChapterData; row: number; position: number; char: string } | null {
  const parsed = parseCardId(id);
  if (!parsed) return null;
  const chapter = getChapter(parsed.chapter);
  const char = chapter?.rows[parsed.row - 1]?.[parsed.position - 1];
  if (!chapter || !char) return null;
  return { chapter, row: parsed.row, position: parsed.position, char };
}

export function exercise(id: string, round: number) {
  const resolved = resolveToken(id);
  if (!resolved) throw new Error("원문 위치를 찾을 수 없습니다.");
  const { chapter, row, position, char } = resolved;
  const line = chapter.lines[row - 1];
  const detail = chapter.overrides[`${row}-${position}`] ?? chapter.glosses[char];
  const target = `${row}행 ${position}번째 ‘${char}’`;
  const syntax = { prompt: `${target}는 이 구절에서 어떤 문법적 역할을 하나요?`, answer: `${detail[1]} · ${detail[2]}` };
  const family = radicalFamilies[char];
  const cards = [
    family ? { prompt: `${target}의 뜻과 소리를 담당하는 부품을 나누고 문맥에서의 뜻을 설명해 보세요.`, answer: `부수 ${family.variants[0].radical}, 음부 ${family.phonetic}. ${detail[2]}` } : syntax,
    { prompt: `${target}의 역할이 드러나도록 주변 구절을 풀어 읽어 보세요.`, answer: detail[2] },
    { prompt: `${target}를 포함한 구절이 이 행의 사유에 어떻게 기여하나요?`, answer: `${detail[2]} ${chapter.philosophy[row - 1]}` },
  ];
  return { line, target, ...cards[round % cards.length] };
}
