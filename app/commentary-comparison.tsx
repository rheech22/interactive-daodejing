import { editions, readings } from "../data/commentaries";

export function CommentaryComparison({ row }: { row: number }) {
  const reading = readings[row];
  return <section className="commentaries" aria-labelledby="commentaries-title">
    <h2 id="commentaries-title">주석 비교 · {reading.keyPhrase}</h2>
    {editions.map((edition, index) => {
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
