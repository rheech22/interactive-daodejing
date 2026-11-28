"use client";

import { encounter } from "../lib/review-store";
import { ReaderKeys } from "./reader-keys";
import { CommentaryComparison } from "./commentary-comparison";
import { readings } from "../data/commentaries";
import { PracticeDock } from "./practice-dock";
import { useRef, useState } from "react";
import { ReaderPopup } from "./reader-popup";
import corpus from "../data/chapter-one.json";

import { GlyphDecomposition } from "./glyph-decomposition";
import { RadicalSimulator } from "./radical-simulator";
import { radicalFamilies } from "../data/radical-families";
import { glyphNotes } from "../data/lenses";

const glosses: Record<string, string[]> = corpus.glosses;
const overrides: Record<string, string[]> = corpus.overrides;

export default function Reader() {
  const [selected, select] = useState<string | null>(null);
  const [openRow, setOpenRow] = useState<number | null>(null);
  const glyphIntroPlayed = useRef(false);
  const [storageError, setStorageError] = useState(false);
  function openToken(id: string | null) {
    select(id);
    if (id) encounter(id).then(() => setStorageError(false)).catch(() => setStorageError(true));
  }
  return <main>
    <header><strong><span className="seal">道</span> 도어</strong></header>
    <article>
      <div className="chapter">제1장</div>
      <h1>도덕경 <small>道德經</small></h1>
      <p className="intro">행 번호를 누르면 구절 풀이를, 글자를 누르면 훈음과 쓰임을 볼 수 있습니다.</p>
      <p className="chapter-guide">첫 두 행은 같은 짜임입니다. 먼저 도를 말로 설명하는 일을, 이어 사물에 이름을 붙이는 일을 묻습니다. 뒤의 네 행에서는 이름이 생기기 전과 후, 욕심이 있을 때와 없을 때에 무엇이 보이는지 따라가 보세요.</p>
      <ReaderKeys selected={selected} openToken={openToken} />
      {corpus.lines.map((line, row) => {
        let position = 0;
        const tokens = Array.from(line, char => {
          if (!glosses[char]) return { char, id: null };
          const id = [row + 1, ++position].join("-");
          return { char, id, detail: overrides[id] ?? glosses[char] };
        });
        const active = tokens.find(token => token.id !== null && token.id === selected);
        const groups = Map.groupBy(tokens.filter(token => token.detail), token => token.char);
        const contrasts = [...groups].filter(([, group]) => new Set(group.map(token => token.detail?.[1])).size > 1);
        return <section key={line} data-verse-row={row + 1} aria-label={`${row + 1}행`}>
          <div className="verse"><button className="number" id={`row-${row + 1}`} aria-label={`${row + 1}행 풀이`}
            aria-haspopup="dialog" aria-expanded={openRow === row} aria-controls={openRow === row ? "row-popup" : undefined}
            onClick={() => setOpenRow(row)}>{String(row + 1).padStart(2, "0")}</button>
          <div>{tokens.map(({char, id, detail}, index) => id ? <button key={id} id={"token-" + id} data-contrast={char === active?.char && contrasts.some(([letter]) => letter === char) || undefined} aria-label={`${id.split("-")[1]}번째 글자 ${char}, ${detail?.[0]}`} aria-haspopup="dialog" aria-controls={selected === id ? "token-popup" : undefined} aria-expanded={selected === id} onClick={() => openToken(selected === id ? null : id)}>{char}</button> : <span className="punct" key={index}>{char}</span>)}</div></div>
          {openRow === row && <ReaderPopup id="row-popup" triggerId={`row-${row + 1}`} label={`${row + 1}행 풀이`} close={() => setOpenRow(null)}>
            <article className="verse-translation">
            <h2>{row + 1}행 풀이</h2>
            <blockquote>{line}</blockquote>
            <h2>우리말 풀이</h2>
            <p>{readings[row].translation}</p>
            {contrasts.map(([char, matches]) => <table key={char}>
              <caption>{char}의 문맥별 쓰임</caption>
              <thead><tr><th>위치</th><th>품사</th><th>이 구절에서의 뜻</th></tr></thead>
              <tbody>{matches.map(token => <tr key={token.id}>
                <th scope="row">{token.id?.split("-")[1]}자</th>
                <td>{token.detail?.[1]}</td><td>{token.detail?.[2]}</td>
              </tr>)}</tbody>
            </table>)}
            <CommentaryComparison row={row} />
          </article>
          </ReaderPopup>}
          {active?.detail && active.id && <ReaderPopup key={active.id} id="token-popup" label="글자 풀이" triggerId={`token-${active.id}`} close={() => select(null)}><div><b>{active.char}</b><strong>{active.detail[0]}</strong><em>{active.detail[1]}</em></div><p className="source-ref">{row + 1}행 {active.id?.split("-")[1]}번째 글자</p>
            <section aria-labelledby="grammar-heading">
              <h2 id="grammar-heading">문법</h2>
              <p>{active.detail[2]}</p>

            </section>
            <section aria-labelledby="glyph-heading">
              <h2 id="glyph-heading">문자·어원</h2>
              <p>{glyphNotes[active.char]}</p>
              <GlyphDecomposition char={active.char} introPlayed={glyphIntroPlayed} />
              {radicalFamilies[active.char] && <RadicalSimulator family={radicalFamilies[active.char]} />}
              <p className="commentary-links"><a href={`https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=${encodeURIComponent(active.char)}`}>漢語多功能字庫 · {active.char} 자형 자료</a></p>
            </section>
          </ReaderPopup>}
        </section>;
      })}
      {storageError && <p role="alert">이 글자를 복습 큐에 저장하지 못했습니다.</p>}
      <PracticeDock />
    </article>
  </main>;
}
