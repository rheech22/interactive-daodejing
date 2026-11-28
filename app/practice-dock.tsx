"use client";

import { useEffect, useRef, useState } from "react";
import { exercise } from "../lib/practice";
import { grade, liveQuery, queue, type LearningEvent } from "../lib/review-store";

export const firstPracticeId = "2-3";

function AnswerControls({ answer, revealed, reveal, rate }: {
  answer: string;
  revealed: boolean;
  reveal: () => void;
  rate: (recalled: boolean) => void;
}) {
  const answerText = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (revealed) answerText.current?.focus({ preventScroll: true });
  }, [revealed]);
  if (!revealed) return <button data-action="reveal" onClick={reveal}>정답 보기</button>;
  return <>
    <p ref={answerText} tabIndex={-1}>{answer}</p>
    <button data-action="good" onClick={() => rate(true)}>맞았어요</button>
    <button data-action="again" onClick={() => rate(false)}>틀렸어요</button>
  </>;
}

export function FirstPractice() {
  const [revealed, reveal] = useState(false);
  const [done, setDone] = useState<boolean | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [replaying, setReplaying] = useState(false);
  useEffect(() => {
    if (!confirmation) return;
    const timer = window.setTimeout(() => setConfirmation(""), 3000);
    return () => window.clearTimeout(timer);
  }, [confirmation]);
  const [error, setError] = useState("");
  useEffect(() => {
    const subscription = liveQuery(queue).subscribe({
      next: cards => setDone(cards.some(card => card.id === firstPracticeId && card.round > 0)),
      error: () => setError("복습 기록을 열 수 없습니다."),
    });
    return () => subscription.unsubscribe();
  }, []);
  async function rate(recalled: boolean) {
    try {
      if (!replaying) await grade({ id: firstPracticeId, round: 0, step: -1 }, recalled);
      setDone(true);
      setConfirmation(replaying ? "다시 풀었습니다." : "이 구절은 복습 일정에 담겼습니다.");
      setReplaying(false);
      reveal(false);
      setError("");
    } catch { setError("평가를 저장하지 못했습니다. 다시 시도해 주세요."); }
  }
  if (done === null && !error) return null;
  if (done && !replaying && !confirmation && !error) {
    return <button id="repeat-practice" onClick={() => setReplaying(true)}>다시 풀기</button>;
  }
  return <aside className="inline-practice" aria-label="구절 인출 연습">
    {confirmation ? <p role="status">{confirmation}</p> : (done === false || replaying) && <>
      <p>道可道와 名可名에서 可 바로 뒤의 道와 名은 각각 어떤 동작을 나타낼까요?</p>
      <AnswerControls answer="道는 ‘말로 표현하다’, 名은 ‘이름을 붙이다’입니다. 두 글자 모두 이 자리에서 동사로 쓰입니다."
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
      next: list => { setCards(list); setNow(Date.now()); },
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
  function start() {
    setSession(due.slice(0, 3)); setIndex(0); reveal(false); setVariant("");
    dialog.current?.showModal();
  }
  return <div className="practice">
    {due.length > 0 && <button id="start-practice" onClick={start}>오늘의 복습 ({due.length})</button>}
    {error && <p role="alert">{error}</p>}
    <dialog ref={dialog} aria-label="3분 복습" onClose={() => setSession([])}>
      {card && content ? <>
        <p>{index + 1} / {session.length} · {content.target}</p>
        <blockquote>{content.line}</blockquote>
        <h2>{variant || content.prompt}</h2>
        <AnswerControls answer={content.answer} revealed={revealed} reveal={() => reveal(true)} rate={rate} />
      </> : <h2>{session.length}문제 복습 완료</h2>}
      {error && <p role="alert">{error}</p>}
      <button onClick={() => dialog.current?.close()}>복습 닫기</button>
    </dialog>
  </div>;
}
