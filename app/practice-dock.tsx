"use client";

import { useEffect, useRef, useState } from "react";
import { exercise } from "../lib/practice";
import { grade, liveQuery, queue, type LearningEvent } from "../lib/review-store";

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
  return <footer className="practice">
    <h2>간격 인출 연습</h2>
    <p>{cards.length ? `복습할 글자 ${due.length}개 · 한 번에 최대 3문제` : "글자 풀이를 열면 첫 인출 문제가 준비됩니다."}</p>
    <button id="start-practice" disabled={!due.length} onClick={start}>3분 복습 시작</button>
    {error && <p role="alert">{error}</p>}
    <dialog ref={dialog} aria-label="3분 복습" onClose={() => setSession([])}>
      {card && content ? <>
        <p>{index + 1} / {session.length} · {content.target}</p>
        <blockquote>{content.line}</blockquote>
        <h2>{variant || content.prompt}</h2>
        {revealed ? <><p>{content.answer}</p>
          <button data-action="again" onClick={() => rate(false)}>다시 연습</button><button data-action="good" onClick={() => rate(true)}>기억했어요</button></>
          : <button data-action="reveal" autoFocus onClick={() => reveal(true)}>답 확인</button>}
      </> : <h2>{session.length}문제 복습 완료</h2>}
      {error && <p role="alert">{error}</p>}
      <button onClick={() => dialog.current?.close()}>복습 닫기</button>
    </dialog>
  </footer>;
}
