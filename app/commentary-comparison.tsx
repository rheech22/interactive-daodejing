import { HanjaText } from "./hanja-text";
import { readings as glosses } from "../lib/hanja-gloss";
import { AnnotatedText } from "./hanja-notes";
import type { ChapterData } from "../lib/chapters";

export function CommentaryComparison({ chapter, row }: { chapter: ChapterData; row: number }) {
  const reading = chapter.readings[row];
  return <section className="commentaries" aria-labelledby={`commentaries-title-${row}`}>
    <h2 id={`commentaries-title-${row}`}>철학 · <AnnotatedText text={reading.keyPhrase} /></h2>
    <p><AnnotatedText text={chapter.philosophy[row]} /></p>
    {chapter.editions.map((edition, index) => {
      const [quote, translation, interpretation] = index === 0 ? reading.wang : reading.he;
      return <figure key={edition.author}>
        <figcaption>{edition.author}</figcaption>
        <q className="classical-quote" lang="zh-Hant">{quote.map(([text, reading], index) =>
          <span className="quote-group" key={index}>
            <span>{Array.from(text, (char, position) => glosses[char]
              ? <span className="hanja-reference" tabIndex={0} key={position} aria-label={`${char}, ${glosses[char]}`}>
                  {char}<span className="hanja-tooltip" lang="ko" aria-hidden="true"><HanjaText text={char} /> · {glosses[char]}</span>
                </span>
              : char)}</span>
            <span lang="ko" className="quote-reading">{reading}</span>
          </span>)}</q>
        <p><AnnotatedText text={translation} /></p>
        <p className="commentary-interpretation"><AnnotatedText text={interpretation} /></p>
        <a href={edition.url}>{edition.title} 원문</a>
      </figure>;
    })}
  </section>;
}
