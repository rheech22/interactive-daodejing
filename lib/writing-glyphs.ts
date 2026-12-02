import chapterOneGlyphs from "../public/glyphs/chapter-one.json";
import writingGlyphs from "../public/glyphs/writing-chapters-one-two.json";
import type { ChapterData } from "./chapters";

// Hand-aligned pen paths and clipping regions in the Iansui glyph coordinates.
// The regions split the outline at junctions in writing order: 首, then 辶.
const daoStrokes = [
  { path: "M439 775 Q505 730 561 652", clip: "390,810 585,810 585,631 390,631", width: 75 },
  { path: "M733 797 Q750 754 645 639", clip: "597,637 697,643 807,725 797,825 708,828", width: 96 },
  { path: "M326 617 Q365 594 428 603 L910 634", clip: "304,635 416,634 585,633 597,637 697,643 923,674 923,586 628,589 570,587 304,568", width: 94 },
  { path: "M602 586 Q597 557 526 493", clip: "570,587 628,589 660,548 567,498 503,494 492,510", width: 80 },
  { path: "M443 502 Q460 469 460 423 L475 66", clip: "399,523 486,493 487,444 489,383 491,335 494,271 496,223 498,149 500,95 509,48 407,48", width: 110 },
  { path: "M478 467 L765 485 Q792 483 780 431 L764 153", clip: "486,493 503,494 567,498 830,524 834,157 792,158 737,156 750,458 487,444", width: 112 },
  { path: "M480 356 L755 369", clip: "489,383 747,395 745,347 491,335", width: 76 },
  { path: "M486 245 L752 258", clip: "494,271 742,281 740,234 496,223", width: 76 },
  { path: "M491 123 L823 132", clip: "498,149 737,156 792,158 840,159 843,86 500,95", width: 100 },
  { path: "M116 743 Q209 681 281 569", clip: "94,765 301,765 301,545 94,545", width: 80 },
  { path: "M60 470 Q100 439 280 470 Q294 469 276 446 L181 302 Q171 288 199 269 Q292 210 282 195 Q247 142 179 85", clip: "34,513 329,513 329,95 226,86 146,86 34,89", width: 112 },
  { path: "M44 46 Q159 78 228 58 Q675 -44 953 -42", clip: "30,89 146,86 226,86 329,95 975,96 975,-86 30,-86", width: 125 },
];

export interface WritingGlyph {
  outline: string[];
  strokes: { path: string; clip: string; width: number }[];
}

const glyphs = writingGlyphs.glyphs as Record<string, { outline: string; strokes: WritingGlyph["strokes"] }>;

export function getWritingGlyph(char: string): WritingGlyph | undefined {
  if (char === "道") {
    return {
      outline: chapterOneGlyphs["道"].paths,
      strokes: daoStrokes.map(stroke => ({ ...stroke, clip: `M${stroke.clip}Z` })),
    };
  }
  const glyph = glyphs[char];
  return glyph && { outline: [glyph.outline], strokes: glyph.strokes };
}

export function assertChapterWritingGlyphs(chapter: Pick<ChapterData, "number" | "lines">) {
  const characters = new Set(chapter.lines.join("").match(/\p{Unified_Ideograph}|〇/gu));
  const invalid = [...characters].filter(char => {
    const glyph = getWritingGlyph(char);
    return !glyph?.outline.length || glyph.outline.some(path => !path?.trim())
      || !glyph.strokes?.length || glyph.strokes.some(({ path, clip, width }) =>
        !path?.trim() || !clip?.trim() || !Number.isFinite(width) || width <= 0
      );
  });
  if (invalid.length) {
    throw new Error(`제${chapter.number}장 필기 데이터 누락 또는 오류: ${invalid.join("、")}`);
  }
}
