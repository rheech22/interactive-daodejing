"use client";

import { ThemePicker } from "./theme-picker";
import { HanjaText } from "./hanja-text";
import { AnnotatedText, HanjaNotes } from "./hanja-notes";
import { encounter, liveQuery, queue, type LearningEvent } from "../lib/review-store";
import { ReaderKeys } from "./reader-keys";
import { CommentaryComparison } from "./commentary-comparison";
import { InlineReview, PracticeDock } from "./practice-dock";
import { useEffect, useLayoutEffect, useMemo, useState, type CSSProperties } from "react";
import { ReaderPopup } from "./reader-popup";
import { Pencil } from "lucide-react";
import dynamic from "next/dynamic";
import { getChapter } from "../lib/chapters";

import { GlyphDecomposition, glyphParts } from "./glyph-decomposition";
import { RadicalSimulator } from "./radical-simulator";
import { radicalFamilies } from "../data/radical-families";
import { glyphNotes } from "../data/lenses";

const WritingPractice = dynamic(() => import("./writing-practice").then(module => module.WritingPractice));

export default function ChapterContent({ chapterNumber }: { chapterNumber: number }) {
  const chapter = getChapter(chapterNumber);
  const rowLengths = useMemo(() => chapter?.rows.map(row => row.length) ?? [], [chapter]);
  const [openedAt, setOpenedAt] = useState(Date.now);
  const [cards, setCards] = useState<LearningEvent[]>([]);
  const [requested, setRequested] = useState<LearningEvent[]>([]);
  const priority = requested.find(item => cards.some(card => card.id === item.id && card.round === item.round && card.at === item.at));
  useLayoutEffect(() => {
    if (priority) document.querySelector<HTMLButtonElement>(`#review-${priority.id} [data-action]`)?.focus();
  }, [requested, priority]);
  const [queueError, setQueueError] = useState(false);
  useEffect(() => {
    const subscription = liveQuery(queue).subscribe({
      next: setCards,
      error: () => setQueueError(true),
    });
    return () => subscription.unsubscribe();
  }, []);
  const [selected, select] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(false);
  function openItem(id: string | null) {
    select(id);
    if (id && !id.endsWith("-0")) encounter(id).then(() => setStorageError(false)).catch(() => setStorageError(true));
  }
  if (!chapter) return null;
  return <>
      <div className="book-tools">
      <PracticeDock currentChapter={chapter.number} cards={cards} onReview={(items, now) => {
        setOpenedAt(now);
        setRequested(items);
      }} />
      <ThemePicker />
      </div>
      <ReaderKeys chapterNumber={chapter.number} rowLengths={rowLengths} selected={selected} openItem={openItem} />
      <div className="chapter-rows" style={{ "--row-count": chapter.lines.length } as CSSProperties}>
      {chapter.lines.map((line, row) => {
        let position = 0;
        const tokens = Array.from(line, char => {
          if (!chapter.glosses[char]) return { char, id: null, position: 0 };
          const tokenPosition = ++position;
          const id = `${chapter.number}-${row + 1}-${tokenPosition}`;
          return { char, id, position: tokenPosition, detail: chapter.overrides[`${row + 1}-${tokenPosition}`] ?? chapter.glosses[char] };
        });
        const rowId = `${chapter.number}-${row + 1}-0`;
        const rowPrefix = `${chapter.number}-${row + 1}-`;
        const active = tokens.find(token => token.id !== null && token.id === selected);
        const groups = Map.groupBy(tokens.filter(token => token.detail), token => token.char);
        const contrasts = [...groups].filter(([, group]) => new Set(group.map(token => token.detail?.[1])).size > 1);
        const candidate = priority ?? cards.find(card => card.due <= openedAt && card.id.startsWith(rowPrefix));
        const due = candidate?.id.startsWith(rowPrefix) ? candidate : undefined;
        return <section key={line} data-verse-row={row + 1} aria-label={`${row + 1}행`}>
          <div className="verse"><button className="number" id={`row-${row + 1}`} aria-label={`${row + 1}행 풀이`}
            aria-haspopup="dialog" aria-expanded={selected === rowId} aria-controls={selected === rowId ? "row-popup" : undefined}
            onClick={() => openItem(rowId)}>{String(row + 1).padStart(2, "0")}</button>
          <div className="verse-text">{tokens.map(({ char, id, position: tokenPosition, detail }, index) => {
            if (!id) return null;
            const next = tokens[index + 1];
            return <span className="verse-unit" key={id}>
              <button id={"token-" + id} data-contrast={char === active?.char && contrasts.some(([letter]) => letter === char) || undefined}
                aria-label={`${tokenPosition}번째 글자 ${char}, ${detail?.[0]}`} aria-haspopup="dialog"
                aria-controls={selected === id ? "token-popup" : undefined} aria-expanded={selected === id}
                onClick={() => openItem(selected === id ? null : id)}>{char}</button>
              {next && !next.id && <span className="punct">{next.char}</span>}
            </span>;
          })}</div></div>
          {selected === rowId && <ReaderPopup id="row-popup" triggerId={`row-${row + 1}`} label={`${row + 1}행 풀이`} close={() => select(null)}>
            <HanjaNotes excluded={line} texts={[
              chapter.readings[row].translation, ...contrasts.flatMap(([, matches]) => matches.map(token => token.detail![2])),
              chapter.readings[row].keyPhrase, chapter.philosophy[row], chapter.readings[row].wang[1], chapter.readings[row].wang[2], chapter.readings[row].he[1], chapter.readings[row].he[2],
            ]}>
            <article className="verse-translation">
            <blockquote className="verse-reading" lang="zh-Hant">
              {tokens.map(({ char, detail }, index) => {
                if (!detail) return null;
                const next = tokens[index + 1];
                const punctuation = next && !next.detail ? next.char : "";
                return <span className="reading-cell" key={index}>
                  <ruby>{char}<rt lang="ko">{detail[0].split(" ").at(-1)}</rt></ruby>
                  {punctuation && <span className="reading-punctuation">{punctuation}</span>}
                </span>;
              })}
            </blockquote>
            <p><AnnotatedText text={chapter.readings[row].translation} /></p>
            {contrasts.map(([char, matches]) => <table key={char}>
              <caption><HanjaText text={char} />의 문맥별 쓰임</caption>
              <thead><tr><th>위치</th><th>품사</th><th>이 구절에서의 뜻</th></tr></thead>
              <tbody>{matches.map(token => <tr key={token.id}>
                <th scope="row">{token.position}자</th>
                <td>{token.detail?.[1]}</td><td><AnnotatedText text={token.detail?.[2] ?? ""} /></td>
              </tr>)}</tbody>
            </table>)}
            <CommentaryComparison chapter={chapter} row={row} />
            <a className="source-ref" href={chapter.source.url}>본문 출처 · {chapter.source.title}</a>
          </article>
            </HanjaNotes>
          </ReaderPopup>}
          {active?.detail && active.id && <ReaderPopup key={active.id} id="token-popup" label="글자 풀이" triggerId={`token-${active.id}`} close={() => select(null)}>
            <TokenExplanation char={active.char} detail={active.detail} row={row + 1} position={active.position} />
          </ReaderPopup>}
          {due && <InlineReview key={due.id + "/" + due.round} card={due} />}
        </section>;
      })}
      </div>
      {storageError && <p role="alert">이 글자를 복습 큐에 저장하지 못했습니다.</p>}
      {queueError && <p role="alert">복습 일정을 불러오지 못했습니다.</p>}
  </>;
}

function TokenExplanation({ char, detail, row, position }: {
  char: string; detail: string[]; row: number; position: number;
}) {
  const [writing, setWriting] = useState(false);
  const family = radicalFamilies[char];
  const [variant, choose] = useState(family?.variants[0]);
  const replacement = variant && variant.char !== char ? variant : undefined;
  const shownChar = replacement?.char ?? char;
  const meaning = replacement?.meaning ?? detail[2];
  const parts = replacement ? [replacement.radical, family.phonetic] : glyphParts[char]?.labels;
  const note = glyphNotes[shownChar];
  const texts = [meaning, ...(replacement ? [family.phonetic] : parts ?? []), note ?? "", family?.phonetic ?? ""];
  return <>
    <HanjaNotes excluded={shownChar} texts={texts} source={
      <a href={`https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=${encodeURIComponent(shownChar)}`}>*<HanjaText text={shownChar} /> 자형 자료</a>
    }>
      <header className="token-heading">
        <div className="token-figure">
          <GlyphDecomposition char={shownChar} />
          {parts && <p className="token-parts">
            <span className="first-part">{replacement ? <HanjaText text={replacement.radical} /> : <AnnotatedText text={parts[0]} />}</span> + <span className="second-part"><AnnotatedText text={parts[1]} /></span>
          </p>}
        </div>
        <div aria-live="polite">
          <div className="token-title">
            <h2>{replacement?.reading ?? detail[0]}</h2>
            {!replacement && <button type="button" className="writing-trigger"
              aria-label={`${char} 필기 연습`} aria-haspopup="dialog" onClick={event => {
                event.currentTarget.focus({ preventScroll: true });
                setWriting(true);
              }}><Pencil size={18} aria-hidden="true" /></button>}
          </div>
          <p className="token-meaning"><AnnotatedText text={meaning} /></p>
          <p className="source-ref"><HanjaText text={replacement ? `${char}에서 부수를 바꾼 글자` : `${detail[1]} · ${row}행 ${position}번째 글자`} /></p>
        </div>
      </header>
      {note && <p className="glyph-note"><AnnotatedText text={note} /></p>}
      {family && variant && <RadicalSimulator family={family} variant={variant} choose={choose} />}
    </HanjaNotes>
    {writing && <WritingPractice char={char} close={() => setWriting(false)} />}
  </>;
}
