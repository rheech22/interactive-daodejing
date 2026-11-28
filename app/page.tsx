"use client";

import { encounter } from "../lib/review-store";
import { ReaderKeys } from "./reader-keys";
import { CommentaryComparison } from "./commentary-comparison";
import { readings } from "../data/commentaries";
import { PracticeDock } from "./practice-dock";
import { useLayoutEffect, useRef, useState } from "react";
import { ReaderPopup } from "./reader-popup";
import corpus from "../data/chapter-one.json";

import { GlyphDecomposition } from "./glyph-decomposition";
import { RadicalSimulator } from "./radical-simulator";
import { radicalFamilies } from "../data/radical-families";
import { glyphNotes } from "../data/lenses";

const glosses: Record<string, string[]> = corpus.glosses;
const overrides: Record<string, string[]> = corpus.overrides;

export default function Reader() {
  const [view, setView] = useState<"cover" | "chapter-one">("cover");
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const turning = useRef(false);
  function turnCover() {
    if (turning.current) return;
    const cover = chapterEntry.current?.parentElement;
    if (!cover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setView("chapter-one");
      return;
    }
    turning.current = true;
    const animation = cover.animate([
      { transform: "perspective(1100px) rotateY(0deg)" },
      { transform: "perspective(1100px) rotateY(-85deg)", opacity: 0.2 },
    ], { duration: 320, easing: "ease-in", fill: "forwards" });
    animation.onfinish = () => { turning.current = false; setView("chapter-one"); };
  }
  const previousView = useRef(view);
  const chapterEntry = useRef<HTMLButtonElement>(null);
  const chapterTitle = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    const destination = view === "cover" ? chapterEntry.current : chapterTitle.current;
    destination?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [view]);

  const [selected, select] = useState<string | null>(null);
  const glyphIntroPlayed = useRef(false);
  const [storageError, setStorageError] = useState(false);
  function openItem(id: string | null) {
    select(id);
    if (id && !id.endsWith("-0")) encounter(id).then(() => setStorageError(false)).catch(() => setStorageError(true));
  }
  return <main className="book">
    {view === "chapter-one" && <button className="page-arrow previous" aria-label="이전 페이지: 표지" onClick={() => setView("cover")}>←</button>}
    {view === "cover" ? <article key="cover" className="book-cover">
      <h1><span lang="zh-Hant">道德經</span><small>도덕경</small></h1>
      <button className="turn-cover" ref={chapterEntry} aria-label="표지를 넘겨 제1장 읽기"
        onClick={turnCover}
        onKeyDown={event => {
          if (event.key === "ArrowRight") { event.preventDefault(); turnCover(); }
        }}
        onPointerDown={event => { swipeStart.current = { x: event.clientX, y: event.clientY }; }}
        onPointerCancel={() => { swipeStart.current = null; }}
        onPointerUp={event => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (start && start.x - event.clientX > 40 && start.x - event.clientX > Math.abs(start.y - event.clientY)) turnCover();
        }}>
        </button>
    </article> :
    <article key="chapter-one" className="book-chapter">
      <h1 className="chapter" ref={chapterTitle} tabIndex={-1}>제1장</h1>
      <p className="intro">행 번호를 누르면 구절 풀이를, 글자를 누르면 훈음과 쓰임을 볼 수 있습니다.</p>
      <ReaderKeys selected={selected} openItem={openItem} />
      {corpus.lines.map((line, row) => {
        let position = 0;
        const tokens = Array.from(line, char => {
          if (!glosses[char]) return { char, id: null };
          const id = [row + 1, ++position].join("-");
          return { char, id, detail: overrides[id] ?? glosses[char] };
        });
        const rowId = `${row + 1}-0`;
        const active = tokens.find(token => token.id !== null && token.id === selected);
        const groups = Map.groupBy(tokens.filter(token => token.detail), token => token.char);
        const contrasts = [...groups].filter(([, group]) => new Set(group.map(token => token.detail?.[1])).size > 1);
        return <section key={line} data-verse-row={row + 1} aria-label={`${row + 1}행`}>
          <div className="verse"><button className="number" id={`row-${row + 1}`} aria-label={`${row + 1}행 풀이`}
            aria-haspopup="dialog" aria-expanded={selected === rowId} aria-controls={selected === rowId ? "row-popup" : undefined}
            onClick={() => openItem(rowId)}>{String(row + 1).padStart(2, "0")}</button>
          <div>{tokens.map(({char, id, detail}, index) => id ? <button key={id} id={"token-" + id} data-contrast={char === active?.char && contrasts.some(([letter]) => letter === char) || undefined} aria-label={`${id.split("-")[1]}번째 글자 ${char}, ${detail?.[0]}`} aria-haspopup="dialog" aria-controls={selected === id ? "token-popup" : undefined} aria-expanded={selected === id} onClick={() => openItem(selected === id ? null : id)}>{char}</button> : <span className="punct" key={index}>{char}</span>)}</div></div>
          {selected === rowId && <ReaderPopup id="row-popup" triggerId={`row-${row + 1}`} label={`${row + 1}행 풀이`} close={() => select(null)}>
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
    </article>}
    {view === "cover" && <button className="page-arrow next" aria-label="다음 페이지: 제1장" onClick={turnCover}>→</button>}
  </main>;
}
