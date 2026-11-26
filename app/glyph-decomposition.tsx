import { useState } from "react";
import diagrams from "../public/glyphs/chapter-one.json";

interface GlyphParts {
  labels: string[];
  paths: string[];
}

const glyphParts: Record<string, GlyphParts> = diagrams;

export function GlyphDecomposition({ char }: { char: string }) {
  const [separated, separate] = useState(false);
  const parts = glyphParts[char];
  if (!parts) return null;

  return <section className="simulator" aria-label="자형 분해기">
    <h2>자형 분해기</h2>
    <svg viewBox="-550 -50 2124 1124" role="img" data-separated={separated}
      aria-label={`${char}의 자형 구성: ${parts.labels.join(", ")}`}>
      <g transform="translate(0 900) scale(1 -1)">
        {parts.paths.map((path, index) =>
          <path key={index} d={path} className={index === 0 ? "first-part" : "second-part"} />)}
      </g>
    </svg>
    <p>{parts.labels.join(" + ")}</p>
    <button type="button" aria-pressed={separated} onClick={() => separate(!separated)}>부품 벌려 보기</button>
    <p><a href="/glyphs/chapter-one.json" download>자형 데이터 다운로드</a></p>
  </section>;
}
