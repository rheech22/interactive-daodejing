"use client";

import { encounter } from "../lib/review-store";
import { ReaderKeys } from "./reader-keys";
import { MeaningSpectrum } from "./meaning-spectrum";
import { editions, readings } from "../data/commentaries";
import { PracticeDock } from "./practice-dock";
import { useState } from "react";
import { BookOpen, X } from "lucide-react";
import corpus from "../data/chapter-one.json";

import { GlyphDecomposition } from "./glyph-decomposition";
import { RadicalSimulator } from "./radical-simulator";
import { radicalFamilies } from "../data/radical-families";
import { glyphNotes, philosophy } from "../data/lenses";

const lenses = ["철학", "문법", "문자·어원"] as const;
type Lens = typeof lenses[number];

const glosses: Record<string, string[]> = corpus.glosses;
const overrides: Record<string, string[]> = corpus.overrides;

export default function Reader() {
  const [selected, select] = useState<string | null>(null);
  const [lens, setLens] = useState<Lens>("문법");
  const [storageError, setStorageError] = useState(false);
  function openToken(id: string | null) {
    select(id);
    if (id) encounter(id).then(() => setStorageError(false)).catch(() => setStorageError(true));
  }
  function explore(id: string, nextLens: Lens) {
    setLens(nextLens);
    openToken(id);
    requestAnimationFrame(() => document.getElementById("token-" + id)?.focus());
  }
  return <main>
    <header><strong><span className="seal">道</span> 도어</strong><span><BookOpen size={16} aria-hidden /> 원문 강독</span></header>
    <article>
      <div className="chapter">도덕경 <i /> 제1장</div>
      <h1>道可道 <small>도가도</small></h1>
      <p className="intro">글자를 선택하면 훈음과 이 구절에서의 쓰임을 볼 수 있습니다.</p>
      <details className="chapter-guide"><summary>이 장을 읽기 전에</summary><p>첫 두 행은 같은 짜임입니다. 먼저 도를 말로 설명하는 일을, 이어 사물에 이름을 붙이는 일을 묻습니다. 뒤의 네 행에서는 이름이 생기기 전과 후, 욕심이 있을 때와 없을 때에 무엇이 보이는지 따라가 보세요.</p></details>
      <ReaderKeys selected={selected} openToken={openToken} changeLens={index => setLens(lenses[index])} />
      <fieldset className="lenses">
        <legend>읽기 렌즈</legend>
        {lenses.map(option => <label key={option}>
          <input type="radio" name="lens" checked={lens === option} onChange={() => setLens(option)} />
          <span>{option}<small>{{ 철학: "주석 비교", 문법: "문맥과 품사", "문자·어원": "자형 분해" }[option]}</small></span>
        </label>)}
      </fieldset>
      <nav className="examples" aria-label="원문에서 바로 체험">
        <button onClick={() => explore(selected ?? "1-1", "철학")}>{selected ? "선택한 행" : "첫 행"}의 주석 비교</button>
        <button onClick={() => explore("3-6", "문자·어원")}>始 부수 교체</button>
        <button onClick={() => explore("4-8", "문자·어원")}>妙 부수 교체</button>
      </nav>
      {corpus.lines.map((line, row) => {
        let position = 0;
        const tokens = Array.from(line, char => {
          if (!glosses[char]) return { char, id: null };
          const id = [row + 1, ++position].join("-");
          return { char, id, detail: overrides[id] ?? glosses[char] };
        });
        const active = tokens.find(token => token.id !== null && token.id === selected);
        const matches = active ? tokens.filter(token => token.char === active.char) : [];
        const contrast = new Set(matches.map(token => token.detail?.[1])).size > 1;
        return <section key={line} data-verse-row={row + 1} aria-label={`${row + 1}행`}>
          <div className="verse"><span className="number" aria-hidden>{String(row + 1).padStart(2, "0")}</span>
          <div>{tokens.map(({char, id, detail}, index) => id ? <button key={id} id={"token-" + id} data-contrast={contrast && char === active?.char || undefined} aria-label={`${id.split("-")[1]}번째 글자 ${char}, ${detail?.[0]}`} aria-expanded={selected === id} onClick={() => openToken(selected === id ? null : id)}>{char}</button> : <span className="punct" key={index}>{char}</span>)}</div></div>
          <details className="verse-translation" id={`translation-${row + 1}`}>
            <summary>우리말 풀이</summary>
            <p>{readings[row].translation}</p>
          </details>
          {active?.detail && <aside aria-label="글자 풀이"><div><b>{active.char}</b><strong>{active.detail[0]}</strong><em>{active.detail[1]}</em></div><p className="source-ref">{row + 1}행 {active.id?.split("-")[1]}번째 글자 · {lens} 렌즈</p>
            <p>{lens === "문법" ? active.detail[2] : lens === "철학" ? philosophy[row] : glyphNotes[active.char]}</p>
            {lens === "철학" && <MeaningSpectrum key={row} row={row} />}
            {lens === "문법" && <p className="commentary-links">이 행의 고전 주석 · {editions.map(edition =>
              <a key={edition.author} href={edition.url}>{edition.author} 제1장 </a>)}</p>}
            {lens === "문자·어원" && <p className="commentary-links"><a href={`https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=${encodeURIComponent(active.char)}`}>漢語多功能字庫 · {active.char} 자형 자료</a></p>}
            {lens === "문자·어원" && <GlyphDecomposition key={`glyph-${active.id}`} char={active.char} />}
            {lens === "문자·어원" && radicalFamilies[active.char] &&
              <RadicalSimulator key={active.id} family={radicalFamilies[active.char]} />}
            {contrast && <table>
              <caption>{active.char}의 문맥별 쓰임</caption>
              <thead><tr><th>위치</th><th>품사</th><th>이 구절에서의 뜻</th></tr></thead>
              <tbody>{matches.map(token => <tr key={token.id} data-selected={token.id === selected}>
                <th scope="row">{token.id?.split("-")[1]}자{token.id === selected && " · 선택"}</th>
                <td>{token.detail?.[1]}</td><td>{token.detail?.[2]}</td>
              </tr>)}</tbody>
            </table>}<button className="close" aria-label="풀이 닫기" onClick={() => { document.getElementById("token-" + active.id)?.focus(); select(null); }}><X size={18}/></button></aside>}
        </section>;
      })}
      {storageError && <p role="alert">이 글자를 복습 큐에 저장하지 못했습니다.</p>}
      <PracticeDock />
    </article>
  </main>;
}
