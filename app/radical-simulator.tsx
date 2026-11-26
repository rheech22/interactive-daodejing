import { useState } from "react";
import type { PhoneticFamily } from "../data/radical-families";

export function RadicalSimulator({ family }: { family: PhoneticFamily }) {
  const [variant, choose] = useState(family.variants[0]);
  const { phonetic, phoneticName } = family;

  return <section className="simulator" aria-label="부수 교체 시뮬레이터">
    <h2>부수 교체 시뮬레이터</h2>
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
