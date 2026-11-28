"use client";

import { HanjaText } from "./hanja-text";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronRight, Folder, FolderOpen, X } from "lucide-react";
import { exercise, rows } from "../lib/practice";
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

export function PracticeDock({ cards, onReview }: { cards: LearningEvent[]; onReview: (cards: LearningEvent[], now: number) => void }) {
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const ordered = [...cards].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  const byLine = Map.groupBy(ordered, card => Number(card.id.split("-")[0]));
  async function reviewNow(selected: LearningEvent[]) {
    const now = Date.now();
    try {
      await advanceReviews(selected, now);
      setError("");
      dialog.current?.close();
      onReview(selected, now);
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
    <button id="review-schedule" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>복습 일정</button>
    <dialog ref={dialog} aria-label="복습 일정"
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }}>

        <button className="close" aria-label="복습 일정 닫기" onClick={() => dialog.current?.close()}>
          <X size={18} aria-hidden="true" />
        </button>
        <ul className="schedule-intro">
          <li>풀이를 처음 연 글자가 위치별로 등록돼요.</li>
          <li>첫 복습은 24시간 뒤예요.</li>
          <li>풀이를 다시 열어도 일정은 그대로예요.</li>
          <li>정답을 보고 평가하면 다음 복습일이 정해져요.</li>
        </ul>
        {!cards.length ? <p>아직 등록된 글자가 없어요.</p> : <>
          <ScheduleBranch label={`제1장 · ${ordered.length}개`} startOpen
            action={<button onClick={() => reviewNow(ordered)}>장 전체 복습하기</button>}>
          {Array.from(byLine, ([line, items]) => <div className="schedule-line" key={line}>
            <ScheduleBranch label={`${line}행 · ${items.length}개`}
              action={<button aria-label={`${line}행 전체 복습하기`} onClick={() => reviewNow(items)}>행 전체 복습하기</button>}>
            <table className="schedule-list" aria-label={`${line}행 글자별 복습 일정`}>
              <thead><tr><th scope="col">글자 · 위치</th><th scope="col">다음 회차</th><th scope="col">다음 복습</th></tr></thead>
              <tbody>{items.map(item => {
                const position = Number(item.id.split("-")[1]);
                const char = rows[line - 1][position - 1];
                const date = new Date(item.due);
                return <tr key={item.id}>
                  <th scope="row"><HanjaText text={char} /> <small>{position}번째</small></th>
                  <td>{item.round + 1}회차</td>
                  <td><time dateTime={date.toISOString()}>{date.toLocaleString("ko-KR", {dateStyle: "short", timeStyle: "short"})}</time><br /><button onClick={() => reviewNow([item])} aria-label={`${line}행 ${position}번째 ${char} 지금 복습하기`}>지금 복습하기</button></td>
                </tr>;
              })}</tbody>
            </table>
            </ScheduleBranch>
          </div>)}
          </ScheduleBranch>
        </>}
      {error && <p role="alert">{error}</p>}
      {cards.length > 0 && <button className="schedule-reset" onClick={reset}>복습 일정 초기화</button>}
    </dialog>
  </div>;
}
