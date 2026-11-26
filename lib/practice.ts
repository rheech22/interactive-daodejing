import corpus from "../data/chapter-one.json";
import { philosophy } from "../data/lenses";
import { radicalFamilies } from "../data/radical-families";

const glosses: Record<string, string[]> = corpus.glosses;
const overrides: Record<string, string[]> = corpus.overrides;

export const rows = corpus.lines.map(line => Array.from(line).filter(char => char in glosses));
export const intervals = [1, 3, 7, 16, 35];

export function exercise(id: string, round: number) {
  const [row, position] = id.split("-").map(Number);
  const char = rows[row - 1]?.[position - 1];
  if (!char) throw new Error("원문 위치를 찾을 수 없습니다.");
  const line = corpus.lines[row - 1];
  const detail = overrides[id] ?? glosses[char];
  const target = `${row}행 ${position}번째 ‘${char}’`;
  const syntax = { prompt: `${target}는 이 구절에서 어떤 문법적 역할을 하나요?`, answer: `${detail[1]} · ${detail[2]}` };
  const family = radicalFamilies[char];
  const cards = [
    family ? { prompt: `${target}의 뜻과 소리를 담당하는 부품을 나누고 문맥에서의 뜻을 설명해 보세요.`, answer: `부수 ${family.variants[0].radical}, 음부 ${family.phonetic}. ${detail[2]}` } : syntax,
    { prompt: `${target}의 역할이 드러나도록 주변 구절을 풀어 읽어 보세요.`, answer: detail[2] },
    { prompt: `${target}를 포함한 구절이 이 행의 사유에 어떻게 기여하나요?`, answer: `${detail[2]} ${philosophy[row - 1]}` },
  ];
  return { line, target, ...cards[round % cards.length] };
}
