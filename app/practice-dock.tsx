"use client";

import { HanjaText } from "./hanja-text";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, FileText, Folder, FolderOpen, X } from "lucide-react";
import { getChapterChar } from "../lib/chapters";
import { exercise, parseCardId } from "../lib/practice";
import { advanceReviews, grade, resetReviewSchedule, type LearningEvent } from "../lib/review-store";

function PracticeQuestion({ question, answer, revealed, reveal, rate }: {
  question: string;
  answer: string;
  revealed: boolean;
  reveal: () => void;
  rate: (recalled: boolean) => void;
}) {
  const answerText = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (revealed) answerText.current?.focus({ preventScroll: true });
  }, [revealed]);
  return <>
    <p><strong>Q.</strong> <HanjaText text={question} /> {!revealed && <button data-action="reveal" onClick={reveal}>정답 보기</button>}</p>
    {revealed && <p className="practice-answer" ref={answerText} tabIndex={-1}>
      <strong>A.</strong> <HanjaText text={answer} />{" "}
      <button data-action="good" onClick={() => rate(true)}>맞았어요</button>{" · "}
      <button data-action="again" onClick={() => rate(false)}>틀렸어요</button>
    </p>}
  </>;
}

export function InlineReview({ card }: { card: LearningEvent }) {
  const [revealed, reveal] = useState(false);
  const [variant, setVariant] = useState("");
  const [error, setError] = useState("");
  const busy = useRef(false);
  const content = exercise(card.id, card.round);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/practice", { method: "POST", body: JSON.stringify({ id: card.id, round: card.round }), signal: controller.signal })
      .then(async response => response.ok && response.status !== 204 ? response.json() : null)
      .then(data => { if (!controller.signal.aborted && data?.prompt) setVariant(data.prompt); })
      .catch(() => {});
    return () => controller.abort();
  }, [card.id, card.round]);

  async function rate(recalled: boolean) {
    if (!revealed || busy.current) return;
    busy.current = true;
    try {
      await grade(card, recalled);
      document.getElementById("token-" + card.id)?.focus({ preventScroll: true });
    } catch {
      setError("평가를 저장하지 못했습니다. 다시 시도해 주세요.");
      busy.current = false;
    }
  }
  return <aside id={`review-${card.id}`} className="practice inline-review" aria-label={content.target + " 복습"}>
    <p><HanjaText text={content.target} /> · {card.round + 1}회차 복습</p>
    <PracticeQuestion question={variant || content.prompt} answer={content.answer} revealed={revealed} reveal={() => reveal(true)} rate={rate} />
    {error && <p role="alert">{error}</p>}
  </aside>;
}

function ScheduleBranch({ label, action, children, startOpen = false }: {
  label: string; action: ReactNode; children: ReactNode; startOpen?: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const id = useId();
  const FolderIcon = open ? FolderOpen : Folder;
  return <>
    <div className="schedule-heading">
      <button className="branch-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <ChevronRight className="branch-chevron" size={15} aria-hidden="true" />
        <FolderIcon size={16} aria-hidden="true" /> {label}
      </button>
      {action}
    </div>
    <div id={id} hidden={!open}>{children}</div>
  </>;
}

export function PracticeDock({ currentChapter, cards, onReview }: {
  currentChapter: number;
  cards: LearningEvent[];
  onReview: (cards: LearningEvent[], now: number) => void;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const ordered = cards
    .map(card => {
      const parsed = parseCardId(card.id);
      if (!parsed) return null;
      const char = getChapterChar(parsed.chapter, parsed.row, parsed.position);
      if (!char) return null;
      return { card, ...parsed, char };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort((a, b) => a.chapter - b.chapter || a.row - b.row || a.position - b.position);
  const byChapter = Map.groupBy(ordered, item => item.chapter);
  async function reviewNow(selected: LearningEvent[], targetChapter: number) {
    const now = Date.now();
    try {
      await advanceReviews(selected, now);
      setError("");
      dialog.current?.close();
      if (targetChapter !== currentChapter) {
        router.push(`/chapters/${targetChapter}`);
      } else {
        onReview(selected, now);
      }
    } catch { setError("복습 일정을 앞당기지 못했습니다. 다시 시도해 주세요."); }
  }
  async function reset() {
    if (!window.confirm("이 브라우저에 저장된 복습 대상과 평가 기록을 모두 삭제할까요?")) return;
    try {
      await resetReviewSchedule();
      setError("");
    } catch { setError("복습 일정을 초기화하지 못했습니다. 다시 시도해 주세요."); }
  }
  return <div className="practice">
    <button id="review-schedule" aria-label="간격 복습 일정" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>간격 복습</button>
    <dialog ref={dialog} aria-label="간격 복습 일정"
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }}>

        <button className="close" aria-label="간격 복습 일정 닫기" onClick={() => dialog.current?.close()}>
          <X size={18} aria-hidden="true" />
        </button>
        <p className="schedule-method">
          <strong><a className="underline underline-offset-2" href="https://ko.wikipedia.org/wiki/간격_반복" target="_blank" rel="noopener noreferrer" aria-label="간격 반복 (새 창에서 열기)">간격 반복</a></strong>은 배운 내용을 시간 간격을 두고 다시 떠올리는 학습법이에요.
        </p>
        <ul className="schedule-intro">
          <li>풀이를 처음 연 글자가 위치별로 등록돼요.</li>
          <li>24시간 뒤, 본문에 첫 복습 질문이 나타나요.</li>
          <li>풀이를 다시 열어도 일정은 그대로예요.</li>
          <li>계속 맞히면 복습 간격이 최대 35일까지 늘어나요.</li>
          <li>틀리면 하루 뒤에 다시 만나요.</li>
        </ul>
        {!ordered.length ? <p>아직 등록된 글자가 없어요.</p> : <>
          {Array.from(byChapter, ([chapterNum, chapterItems]) => {
            const byLine = Map.groupBy(chapterItems, item => item.row);
            return <ScheduleBranch key={chapterNum} label={`제${chapterNum}장 · ${chapterItems.length}개`}
              startOpen={byChapter.size === 1 || chapterNum === currentChapter}
              action={<button aria-label={`제${chapterNum}장 전체 복습하기`} onClick={() => reviewNow(chapterItems.map(item => item.card), chapterNum)}>장 전체 복습하기</button>}>
              {Array.from(byLine, ([line, items]) => <div className="schedule-line" key={line}>
                <ScheduleBranch label={`${line}행 · ${items.length}개`}
                  action={<button aria-label={`제${chapterNum}장 ${line}행 전체 복습하기`} onClick={() => reviewNow(items.map(item => item.card), chapterNum)}>행 전체 복습하기</button>}>
                <ul className="schedule-list" aria-label={`제${chapterNum}장 ${line}행 글자별 복습 일정`}>
                  {items.map(item => {
                    const date = new Date(item.card.due);
                    const shortDate = [date.getFullYear() % 100, date.getMonth() + 1, date.getDate()]
                      .map(part => String(part).padStart(2, "0")).join("-");
                    return <li key={item.card.id}>
                      <span><FileText size={14} strokeWidth={1.5} aria-hidden="true" /> {item.position}번째 <HanjaText text={item.char} /></span>
                      <span>· {item.card.round + 1}회차</span>
                      <span>· <time dateTime={date.toISOString()} title={date.toLocaleString("ko-KR")}>{shortDate}</time></span>
                      <span>· <button onClick={() => reviewNow([item.card], chapterNum)} aria-label={`제${chapterNum}장 ${line}행 ${item.position}번째 ${item.char} 지금 복습하기`}>지금 복습하기</button></span>
                    </li>;
                  })}
                </ul>
                </ScheduleBranch>
              </div>)}
            </ScheduleBranch>;
          })}
        </>}
      {error && <p role="alert">{error}</p>}
      {ordered.length > 0 && <button className="schedule-reset" onClick={reset}>복습 일정 초기화</button>}
    </dialog>
  </div>;
}
