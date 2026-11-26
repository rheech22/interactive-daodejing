import { useState } from "react";
import { editions, readings } from "../data/commentaries";

const positions = ["왕필", "나란히 읽기", "하상공"];

export function MeaningSpectrum({ row }: { row: number }) {
  const [position, setPosition] = useState(1);
  const reading = readings[row];
  return <section className="spectrum" aria-labelledby="spectrum-title">
    <h2 id="spectrum-title">의미 스펙트럼 · {reading.keyPhrase}</h2>
    <label htmlFor="meaning-range">주석 비교</label>
    <input id="meaning-range" type="range" min={0} max={2} step={1} value={position}
      aria-valuetext={positions[position]} onChange={event => setPosition(Number(event.target.value))} />
    <ul aria-hidden="true">{positions.map(title => <li key={title}>{title}</li>)}</ul>
    {editions.map((edition, index) => {
      if ((position === 0 && index === 1) || (position === 2 && index === 0)) return null;
      const [quote, translation, interpretation] = index === 0 ? reading.wang : reading.he;
      return <figure key={edition.author}>
        <figcaption>{edition.author} · <q lang="zh-Hant">{quote}</q></figcaption>
        <p><strong>주석 풀이</strong> {translation}</p>
        <p><strong>해설</strong> {interpretation}</p>
        <a href={edition.url}>{edition.title} 원문</a>
      </figure>;
    })}
  </section>;
}
