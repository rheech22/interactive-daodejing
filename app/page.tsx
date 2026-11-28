import { ThemePicker } from "./theme-picker";
import Link from "next/link";

export default function CoverPage() {
  return <main className="book">
    <article className="book-cover">
      <div className="book-tools"><ThemePicker /></div>
      <hgroup>
        <h1><span lang="zh-Hant">道德經</span><small>도덕경</small></h1>
        <p>도덕경을 읽으며 익히는 한자</p>
      </hgroup>
    </article>
    <Link className="page-margin next" href="/chapters/1" aria-label="다음 페이지: 제1장"><span>제1장</span></Link>
  </main>;
}
