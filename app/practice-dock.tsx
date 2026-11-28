"use client";

import { useEffect, useRef, useState } from "react";
import { exercise, intervals, rows } from "../lib/practice";
import { grade, liveQuery, queue, resetReviewSchedule, type LearningEvent } from "../lib/review-store";

export const firstPracticeId = "2-3";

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
    <p><strong>Q.</strong> {question} {!revealed && <button data-action="reveal" onClick={reveal}>정답 보기</button>}</p>
    {revealed && <p className="practice-answer" ref={answerText} tabIndex={-1}>
      <strong>A.</strong> {answer}{" "}
      <button data-action="good" onClick={() => rate(true)}>맞았어요</button>{" · "}
      <button data-action="again" onClick={() => rate(false)}>틀렸어요</button>
    </p>}
  </>;
}

export function FirstPractice() {
  const [revealed, reveal] = useState(false);
  const [done, setDone] = useState<boolean | null>(null);
  const [confirmation, setConfirmation] = useState("");
  useEffect(() => {
    if (!confirmation) return;
    const timer = window.setTimeout(() => setConfirmation(""), 3000);
    return () => window.clearTimeout(timer);
  }, [confirmation]);
  const [error, setError] = useState("");
  useEffect(() => {
    const subscription = liveQuery(queue).subscribe({
      next: cards => {
        setDone(cards.some(card => card.id === firstPracticeId && card.round > 0));
        if (!cards.length) setConfirmation("");
      },
      error: () => setError("복습 기록을 열 수 없습니다."),
    });
    return () => subscription.unsubscribe();
  }, []);
  async function rate(recalled: boolean) {
    try {
      await grade({ id: firstPracticeId, round: 0, step: -1 }, recalled);
      setDone(true);
      setConfirmation("이 구절은 복습 일정에 담겼습니다.");
      reveal(false);
      setError("");
    } catch { setError("평가를 저장하지 못했습니다. 다시 시도해 주세요."); }
  }
  if (done !== false && !confirmation && !error) return null;
  return <aside className="inline-practice" aria-label="구절 인출 연습">
    {confirmation ? <p role="status">{confirmation}</p> : done === false && <>
      <PracticeQuestion question="道可道와 名可名에서 可 바로 뒤의 道와 名은 각각 어떤 동작을 나타낼까요?" answer="道는 ‘말로 표현하다’, 名은 ‘이름을 붙이다’입니다. 두 글자 모두 이 자리에서 동사로 쓰입니다."
        revealed={revealed} reveal={() => reveal(true)} rate={rate} />
    </>}
    {error && <p role="alert">{error}</p>}
  </aside>;
}

export function PracticeDock() {
  const [cards, setCards] = useState<LearningEvent[]>([]);
  const [now, setNow] = useState(Date.now);
  const [session, setSession] = useState<LearningEvent[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, reveal] = useState(false);
  const [variant, setVariant] = useState("");
  const [error, setError] = useState("");
  const busy = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const card = session[index];
  const due = cards.filter(item => item.due <= now);
  const content = card && exercise(card.id, card.round);

  useEffect(() => {
    const subscription = liveQuery(queue).subscribe({
      next: list => {
        setCards(list);
        setNow(Date.now());
        if (!list.length) setSession([]);
      },
      error: () => setError("복습 기록을 열 수 없습니다. 브라우저 저장소를 확인해 주세요."),
    });
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => { subscription.unsubscribe(); clearInterval(timer); };
  }, []);

  useEffect(() => {
    if (!card) return;
    const controller = new AbortController();
    fetch("/api/practice", { method: "POST", body: JSON.stringify({ id: card.id, round: card.round }), signal: controller.signal })
      .then(async response => response.ok && response.status !== 204 ? response.json() : null)
      .then(data => { if (!controller.signal.aborted && data?.prompt) setVariant(data.prompt); })
      .catch(() => {});
    return () => controller.abort();
  }, [card]);

  async function rate(recalled: boolean) {
    if (!card || !revealed || busy.current) return;
    busy.current = true;
    try {
      await grade(card, recalled);
      setVariant(""); reveal(false); setError(""); setIndex(index + 1);
    } catch { setError("평가를 저장하지 못했습니다. 다시 시도해 주세요."); }
    finally { busy.current = false; }
  }
  async function reset() {
    if (!window.confirm("이 브라우저에 저장된 복습 대상과 평가 기록을 모두 삭제할까요?")) return;
    try {
      await resetReviewSchedule();
      setError("");
    } catch { setError("복습 일정을 초기화하지 못했습니다. 다시 시도해 주세요."); }
  }
  function start() {
    setSession(due.slice(0, 3)); setIndex(0); reveal(false); setVariant("");

  }
  return <div className="practice">
    <button id="review-schedule" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>복습 일정</button>
    <dialog ref={dialog} aria-label={session.length ? "3분 복습" : "복습 일정"} onClose={() => setSession([])}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }}>
      {!session.length ? <>
        <h2>복습 일정</h2>
        {!cards.length ? <p>아직 복습할 대상이 없습니다. 글자 풀이를 열거나 2행 문제를 풀면 이곳에 담깁니다.</p> : <>
          <p>전체 {cards.length}개 · 지금 복습할 대상 {due.length}개</p>
          {due.length > 0 && <button onClick={start}>지금 {Math.min(3, due.length)}문제 복습하기</button>}
          <table className="schedule-list">
            <thead><tr><th scope="col">대상 · 위치</th><th scope="col">학습 단계</th><th scope="col">다음 복습</th></tr></thead>
            <tbody>{cards.map(item => {
              const [line, position] = item.id.split("-").map(Number);
              const date = new Date(item.due);
              return <tr key={item.id}>
                <th scope="row">{rows[line - 1][position - 1]} <small>{line}행 {position}자</small></th>
                <td>{item.round === 0 ? "첫 복습 전" : item.step < 0 ? "다시 익히기" : `${item.step + 1}단계 · ${intervals[item.step]}일 간격`}</td>
                <td>{item.due <= now ? "지금 가능" : <time dateTime={date.toISOString()}>{date.toLocaleString("ko-KR", {dateStyle: "short", timeStyle: "short"})}</time>}</td>
              </tr>;
            })}</tbody>
          </table>
          <button onClick={reset}>복습 일정 초기화</button>
        </>}
      </> : card && content ? <>
        <p>{index + 1} / {session.length} · {content.target}</p>
        <blockquote>{content.line}</blockquote>
        <PracticeQuestion question={variant || content.prompt} answer={content.answer} revealed={revealed} reveal={() => reveal(true)} rate={rate} />
      </> : <h2>{session.length}문제 복습 완료</h2>}
      {error && <p role="alert">{error}</p>}
      {session.length > 0 && <button onClick={() => setSession([])}>일정으로</button>}
      <button onClick={() => dialog.current?.close()}>닫기</button>
    </dialog>
  </div>;
}
