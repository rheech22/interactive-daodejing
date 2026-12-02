import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { getStrokeOutlinePoints, getStrokePoints } from "perfect-freehand";
import { Eye, EyeOff, RotateCcw, X } from "lucide-react";
import { getWritingGlyph } from "../lib/writing-glyphs";
import { WritingStrokeDemo, writingDemoDuration } from "./writing-stroke-demo";

const inkIdleTime = 3000;
const inkFadeTime = 240;
const brushHoldTime = 160;

function inkPath(points: number[][], size: number, complete: boolean, pen: boolean, held = false) {
  const options = {
    size, thinning: 0.42, smoothing: 0.72, streamline: 0.45,
    simulatePressure: !pen, last: complete,
  };
  const stroke = getStrokePoints(points, options);
  const length = stroke.at(-1)?.runningLength ?? 0;
  // Leave short marks rounded so a brush dot keeps its weight.
  const taperLength = Math.max(0, length - size * 0.65);
  const outline = getStrokeOutlinePoints(stroke, {
    ...options,
    end: { taper: held ? 0 : Math.min(size * 1.4, taperLength * 0.32) },
  });
  if (!outline.length) return "";
  const [firstX, firstY] = outline[0];
  const [lastX, lastY] = outline[outline.length - 1];
  const curves = outline.map(([x, y], index) => {
    const [nextX, nextY] = outline[(index + 1) % outline.length];
    return `Q${x},${y} ${(x + nextX) / 2},${(y + nextY) / 2}`;
  });
  return `M${(firstX + lastX) / 2},${(firstY + lastY) / 2}${curves.join("")}Z`;
}

export function WritingPractice({ char, close }: { char: string; close: () => void }) {
  const [glyph] = useState(() => {
    const glyph = getWritingGlyph(char);
    if (!glyph) throw new Error(`${char} 필기 데이터가 없습니다.`);
    return glyph;
  });
  const demoDuration = writingDemoDuration(glyph.strokes.length);
  const dialog = useRef<HTMLDialogElement>(null);
  const pointer = useRef<number | null>(null);
  const points = useRef<number[][]>([]);
  const penSize = useRef(18);
  const holdTimer = useRef<number>(undefined);
  const holdAnchor = useRef<number[]>([]);
  const heldTip = useRef(false);
  const fadeTimer = useRef<number>(undefined);
  const clearTimer = useRef<number>(undefined);
  const [replay, setReplay] = useState(0);
  const [phase, setPhase] = useState<"demo" | "hold" | "write">("demo");
  const [showTemplate, setShowTemplate] = useState(false);
  const [strokes, setStrokes] = useState<string[]>([]);
  const [activePath, setActivePath] = useState("");
  const [fading, setFading] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (phase === "write") return;
    const duration = phase === "hold" ? (reduced ? 1400 : 950) : (reduced ? 0 : demoDuration);
    const timeout = window.setTimeout(() => setPhase(phase === "demo" ? "hold" : "write"), duration);
    return () => window.clearTimeout(timeout);
  }, [phase, replay, reduced, demoDuration]);

  useEffect(() => () => {
    window.clearTimeout(holdTimer.current);
    window.clearTimeout(fadeTimer.current);
    window.clearTimeout(clearTimer.current);
  }, []);

  function resetInk() {
    window.clearTimeout(holdTimer.current);
    window.clearTimeout(fadeTimer.current);
    window.clearTimeout(clearTimer.current);
    pointer.current = null;
    points.current = [];
    setStrokes([]);
    setActivePath("");
    setFading(false);
  }

  function addPoints(event: PointerEvent<SVGSVGElement>) {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    const samples = event.nativeEvent.getCoalescedEvents?.();
    for (const sample of samples?.length ? samples : [event.nativeEvent]) {
      points.current.push([sample.clientX - left, sample.clientY - top, sample.pressure]);
    }
  }

  function startStroke(event: PointerEvent<SVGSVGElement>) {
    if (phase !== "write" || pointer.current !== null || event.button !== 0) return;
    window.clearTimeout(fadeTimer.current);
    window.clearTimeout(clearTimer.current);
    if (fading) setStrokes([]);
    setFading(false);
    pointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    penSize.current = Math.min(20, Math.max(12, event.currentTarget.clientWidth * 0.034));
    points.current = [];
    addPoints(event);
    holdAnchor.current = points.current[0];
    heldTip.current = false;
    setActivePath(inkPath(points.current, penSize.current, false, event.pointerType === "pen"));
  }

  function moveStroke(event: PointerEvent<SVGSVGElement>) {
    if (pointer.current !== event.pointerId) return;
    addPoints(event);
    const point = points.current[points.current.length - 1];
    const [anchorX, anchorY] = holdAnchor.current;
    const pen = event.pointerType === "pen";
    if (Math.hypot(point[0] - anchorX, point[1] - anchorY) >= 3) {
      holdAnchor.current = point;
      heldTip.current = false;
      window.clearTimeout(holdTimer.current);
      holdTimer.current = window.setTimeout(() => {
        heldTip.current = true;
        setActivePath(inkPath(points.current, penSize.current, false, pen, true));
      }, brushHoldTime);
    }
    setActivePath(inkPath(points.current, penSize.current, false, pen, heldTip.current));
  }

  function endStroke(event: PointerEvent<SVGSVGElement>) {
    if (pointer.current !== event.pointerId) return;
    window.clearTimeout(holdTimer.current);
    pointer.current = null;
    const path = inkPath(points.current, penSize.current, true, event.pointerType === "pen", heldTip.current);
    points.current = [];
    setStrokes(previous => [...previous, path]);
    setActivePath("");
    fadeTimer.current = window.setTimeout(() => {
      setFading(true);
      clearTimer.current = window.setTimeout(() => {
        setStrokes([]);
        setFading(false);
      }, reduced ? 0 : inkFadeTime);
    }, inkIdleTime);
  }

  return <dialog ref={dialog} className="writing-practice" aria-label={`${char} 필기 연습`}
    onCancel={event => {
      event.preventDefault();
      event.stopPropagation();
      close();
    }}>
    {phase === "write" && showTemplate && <WritingStrokeDemo glyph={glyph} complete guide />}
    <svg className="writing-ink" aria-hidden="true" data-ready={phase === "write"}
      onPointerDown={startStroke} onPointerMove={moveStroke} onPointerUp={endStroke}
      onPointerCancel={endStroke} onLostPointerCapture={endStroke}>
      <g data-fading={fading}>{strokes.map((path, index) => <path key={index} d={path} />)}</g>
      <path d={activePath} />
    </svg>
    {phase !== "write" && <WritingStrokeDemo key={replay} glyph={glyph} complete={phase === "hold" || reduced} />}
    <p className="writing-guide" role="status">
      {phase === "write"
        ? (showTemplate ? "밑글자를 따라 써 보세요." : "기억으로 써 보세요.")
        : `${char}의 획순을 살펴보세요.`}
    </p>
    <div className="writing-controls">
      <button type="button" aria-label="밑글자 표시" aria-pressed={showTemplate}
        title={showTemplate ? "밑글자 숨기기" : "밑글자 보이기"}
        onClick={() => setShowTemplate(value => !value)}>
        {showTemplate ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
      </button>
      <button type="button" aria-label="획순 다시 보기" title="획순 다시 보기" onClick={() => {
        resetInk();
        setPhase("demo");
        setReplay(value => value + 1);
      }}><RotateCcw size={20} aria-hidden="true" /></button>
      <button type="button" aria-label="필기 연습 닫기" title="필기 연습 닫기" onClick={close}>
        <X size={22} aria-hidden="true" />
      </button>
    </div>
  </dialog>;
}
