import { createContext, useContext, type ReactNode } from "react";
import { readings } from "../lib/hanja-gloss";

const Notes = createContext<string[]>([]);

export function HanjaNotes({ excluded, texts, children }: { excluded: string; texts: string[]; children: ReactNode }) {
  const chars = [...new Set(Array.from(texts.join("")))].filter(char => !excluded.includes(char) && readings[char]);
  return <Notes.Provider value={chars}>
    {children}
    {chars.length > 0 && <section aria-label="한자 주석">
      <h2>한자 주석</h2>
      <ol className="hanja-notes">{chars.map((char, i) =>
        <li key={char} id={`hanja-note-${i + 1}`}>{char} · {readings[char]}</li>
      )}</ol>
    </section>}
  </Notes.Provider>;
}

export function AnnotatedText({ text }: { text: string }) {
  const chars = useContext(Notes);
  return <>{Array.from(text, (char, index) => {
    const number = chars.indexOf(char) + 1;
    if (!number) return char;
    return <span key={index} className="hanja-reference">
      <a href={`#hanja-note-${number}`} aria-label={`${char}, 주석 ${number}, ${readings[char]}`}
        onClick={event => {
          event.preventDefault();
          document.getElementById(`hanja-note-${number}`)?.scrollIntoView({ block: "nearest" });
        }}>{char}<sup>{number}</sup></a>
      <span className="hanja-tooltip" aria-hidden="true">{char} · {readings[char]}</span>
    </span>;
  })}</>;
}
