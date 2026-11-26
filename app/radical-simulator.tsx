import { useState } from "react";
import type { PhoneticFamily } from "../data/radical-families";

export function RadicalSimulator({ family }: { family: PhoneticFamily }) {
  const [variant, choose] = useState(family.variants[0]);
  const [separated, separate] = useState(false);
  const { phonetic, phoneticName } = family;

  return <section className="simulator" aria-label="부수·음부 실험">
    <h2>부수·음부 분해기</h2>
    <svg viewBox="0 0 300 100" role="img"
      aria-label={`${variant.char}, 뜻을 나타내는 ${variant.radical}와 소리를 나타내는 ${phonetic}`}
      data-separated={separated}>
      <g textAnchor="middle" fontFamily="serif" fontSize="68">
        <text className="semantic-part" x="129" y="75" textLength="38" lengthAdjust="spacingAndGlyphs">{variant.radical}</text>
        <text className="phonetic-part" x="171" y="75" textLength="46" lengthAdjust="spacingAndGlyphs">{phonetic}</text>
      </g>
    </svg>
    <button type="button" aria-pressed={separated} onClick={() => separate(!separated)}>부품 벌려 보기</button>
    <p>음부 <strong>{phonetic} ({phoneticName})</strong>를 고정하고 왼쪽 부수를 바꿔 보세요.</p>
    <fieldset>
      <legend>부수 교체</legend>
      {family.variants.map(option => <label key={option.char}>
        <input type="radio" name="radical" checked={variant === option} onChange={() => choose(option)} />
        {option.radical} {option.radicalName}
      </label>)}
    </fieldset>
    <p className="variant-result" aria-live="polite"><strong>{variant.char} · {variant.reading}</strong> {variant.meaning}</p>
    <a download={`${family.variants[0].char}-구조.json`}
      href={`data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(family, null, 2))}`}>구조 데이터 다운로드</a>
  </section>;
}
