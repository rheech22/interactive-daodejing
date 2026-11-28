import { HanjaText } from "./hanja-text";
import { createContext, useContext, type ReactNode } from "react";
import { readings } from "../lib/hanja-gloss";

const Notes = createContext<string[]>([]);

export function HanjaNotes({ excluded, texts, children, source }: { excluded: string; texts: string[]; children: ReactNode; source?: ReactNode }) {
  const chars = [...new Set(Array.from(texts.join("")))].filter(char => !excluded.includes(char) && readings[char]);
  const list = chars.length > 0 && <ol className="hanja-notes" aria-label="한자 주석">{chars.map((char, i) =>
    <li key={char} id={`hanja-note-${i + 1}`}><HanjaText text={char} /> · {readings[char]}</li>
  )}</ol>;
  return <Notes.Provider value={chars}>
    {children}
    {source ? <footer className="token-footnotes">{list}{source}</footer> : list && <section aria-label="한자 주석">
      <h2>한자 주석</h2>
      {list}
    </section>}
  </Notes.Provider>;
}

export function AnnotatedText({ text }: { text: string }) {
  const chars = useContext(Notes);
  return <>{Array.from(text, (char, index) => {
    const number = chars.indexOf(char) + 1;
    if (!number) return /\p{Script=Han}/u.test(char) ? <span className="hanja" key={index}>{char}</span> : char;
    return <span key={index} className="hanja-reference">
      <a href={`#hanja-note-${number}`} aria-label={`${char}, 주석 ${number}, ${readings[char]}`}
        onClick={event => {
          event.preventDefault();
          document.getElementById(`hanja-note-${number}`)?.scrollIntoView({ block: "nearest" });
        }}><HanjaText text={char} /><sup>{number}</sup></a>
      <span className="hanja-tooltip" aria-hidden="true"><HanjaText text={char} /> · {readings[char]}</span>
    </span>;
  })}</>;
}
