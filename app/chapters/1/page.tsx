import type { Metadata } from "next";
import Link from "next/link";
import ChapterContent from "../../chapter-content";
import { NextChapterNotice } from "../../next-chapter-notice";

export const metadata: Metadata = {
  title: "도덕경 제1장 · 道可道，非常道",
  description: "도덕경 제1장의 원문과 독음, 우리말 풀이를 읽고 왕필과 하상공의 주석을 비교해요.",
};

export default function ChapterOnePage() {
  return <main className="book">
    <Link className="page-margin previous" href="/" aria-label="이전 페이지: 표지"><span>표지</span></Link>
    <article className="book-chapter">
      <h1 className="chapter" tabIndex={-1}>제1장</h1>
      <ChapterContent />
    </article>
    <NextChapterNotice />
  </main>;
}
