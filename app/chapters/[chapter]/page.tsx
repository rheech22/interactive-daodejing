import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterContent from "../../chapter-content";
import { NextChapterNotice } from "../../next-chapter-notice";
import { chapters, getChapter, parseChapterParam } from "../../../lib/chapters";
import { assertChapterWritingGlyphs } from "../../../lib/writing-glyphs";

export const dynamicParams = false;

export function generateStaticParams() {
  chapters.forEach(assertChapterWritingGlyphs);
  return chapters.map(chapter => ({ chapter: String(chapter.number) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ chapter: string }>;
}): Promise<Metadata> {
  const { chapter: raw } = await params;
  const chapter = parseChapterParam(raw);
  if (!chapter) return {};
  return {
    title: chapter.metaTitle,
    description: chapter.metaDescription,
  };
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ chapter: string }>;
}) {
  const { chapter: raw } = await params;
  const chapter = parseChapterParam(raw);
  if (!chapter) notFound();

  const previous = chapter.number === 1
    ? { href: "/", label: "표지" }
    : { href: `/chapters/${chapter.number - 1}`, label: `제${chapter.number - 1}장` };
  const nextChapter = getChapter(chapter.number + 1);

  return <main className="book">
    <Link className="page-margin previous" href={previous.href} aria-label={`이전 페이지: ${previous.label}`}>
      <span>{previous.label}</span>
    </Link>
    <article className="book-chapter">
      <h1 className="chapter" tabIndex={-1}>{chapter.title}</h1>
      <ChapterContent key={chapter.number} chapterNumber={chapter.number} />
    </article>
    {nextChapter ? (
      <Link className="page-margin next" href={`/chapters/${nextChapter.number}`} aria-label={`다음 페이지: ${nextChapter.title}`}>
        <span>{nextChapter.title}</span>
      </Link>
    ) : (
      <NextChapterNotice key={chapter.number + 1} chapter={chapter.number + 1} />
    )}
  </main>;
}
