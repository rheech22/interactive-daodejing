import { useEffect, useState } from "react";
import { rows } from "../lib/practice";

interface ReaderKeysProps {
  selected: string | null;
  openToken: (id: string | null) => void;
  changeLens: (index: number) => void;
}

export function ReaderKeys({ selected, openToken, changeLens }: ReaderKeysProps) {
  const [enabled, enable] = useState(true);
  useEffect(() => {
    function handle(event: KeyboardEvent) {
      const target = event.target;
      if (!enabled || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
        !(target instanceof HTMLElement) || target.isContentEditable || target.closest('textarea, select, input:not([type=radio]):not([type=checkbox]):not([type=range])')) return;
      const key = event.key;
      if (target.id === "meaning-range" && (key === "h" || key === "l")) {
        const slider = target as HTMLInputElement;
        if (key === "h") slider.stepDown(); else slider.stepUp();
        slider.dispatchEvent(new Event("input", { bubbles: true }));
        event.preventDefault();
        return;
      }
      if (key === "s" && !document.querySelector(".practice dialog[open]")) {
        document.getElementById("meaning-range")?.focus();
        return;
      }
      const dialog = document.querySelector(".practice dialog[open]");
      if (dialog) {
        const action = ({ " ": "reveal", "1": "again", "2": "good" } as Record<string,string>)[key];
        if (!action || (key === " " && target.matches("button"))) return;
        const button = dialog.querySelector<HTMLButtonElement>(`[data-action="${action}"]`);
        if (button) { event.preventDefault(); if (!event.repeat) button.click(); }
        return;
      }
      const popup = target.closest("#token-popup");
      if (popup && ["ArrowLeft", "ArrowRight", "h", "l"].includes(key)) {
        if (target.matches('input[type="range"]')) return;
        const group = target.matches('input[name="radical"]') ? "radical" : "lens";
        const options = Array.from(popup.querySelectorAll<HTMLInputElement>(`input[name="${group}"]`));
        const current = options.findIndex(option => option.checked);
        if (current < 0) return;
        const direction = key === "ArrowLeft" || key === "h" ? -1 : 1;
        const next = options[(current + direction + options.length) % options.length];
        event.preventDefault();
        next.focus();
        next.click();
        return;
      }
      if (popup && !["1", "2", "3", "d", "[", "]"].includes(key)) return;
      const focusToken = target.closest<HTMLButtonElement>(".verse button");
      const cursor = focusToken?.id.replace("token-", "") || selected;
      const [line, position] = (cursor || "1-1").split("-").map(Number);
      const token = (id: string) => document.getElementById("token-" + id);
      if (["h","j","k","l","g","G","0","$"].includes(key)) {
        let row = line, col = position;
        if (key === "g") { row = 1; col = 1; }
        else if (key === "G") { row = rows.length; col = rows[row - 1].length; }
        else if (key === "0") col = 1;
        else if (key === "$") col = rows[row - 1].length;
        else if (cursor) {
          if (key === "j") row = Math.min(rows.length, row + 1);
          if (key === "k") row = Math.max(1, row - 1);
          if (key === "h") col--;
          if (key === "l") col++;
          col = Math.max(1, Math.min(rows[row - 1].length, col));
        }
        const id = row + "-" + col;
        if (selected && selected !== id) openToken(null);
        token(id)?.focus();
      } else if (["1","2","3"].includes(key)) {
        changeLens(Number(key) - 1);
      } else if (key === "Escape" && selected) {
        token(selected)?.focus(); openToken(null);
      } else if (key === "d") {
        document.querySelector<HTMLButtonElement>(".simulator button[aria-pressed]")?.click();
      } else if (key === "[" || key === "]") {
        const options = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="radical"]'));
        const current = options.findIndex(option => option.checked);
        if (current >= 0) options[(current + (key === "]" ? 1 : -1) + options.length) % options.length].click();
      } else if (key === "t") {
        const row = target.closest<HTMLElement>("[data-verse-row]")?.dataset.verseRow ?? line;
        const translation = document.querySelector<HTMLDetailsElement>(`#translation-${row}`);
        if (translation && !event.repeat) translation.open = !translation.open;
      } else if (key === "r") {
        document.querySelector<HTMLButtonElement>("#start-practice")?.click();
      } else if (key === "?") {
        const help = document.querySelector<HTMLDetailsElement>(".keyboard-help");
        if (help) { help.open = !help.open; help.querySelector("summary")?.focus(); }
      } else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [enabled, selected, openToken, changeLens]);

  return <details className="keyboard-help">
    <summary>키보드 도움말 (?)</summary>
    <label><input type="checkbox" checked={enabled} onChange={e => enable(e.target.checked)} /> 한 글자 단축키 사용</label>
    <dl>
      <dt>H / L · J / K</dt><dd>이전·다음 글자 / 아래·위 행</dd>
      <dt>0 / $ · g / G</dt><dd>행의 처음·끝 / 장의 처음·끝</dd>
      <dt>Enter · Esc</dt><dd>글자 풀이 열기·닫기 / 풀이 또는 복습 닫기</dd>
      <dt>t</dt><dd>현재 행의 우리말 풀이 열기·닫기</dd>
      <dt>← / → · h / l</dt><dd>글자 풀이 안에서 이전·다음 읽기 렌즈</dd>
      <dt>1 / 2 / 3</dt><dd>철학 / 문법 / 문자·어원 렌즈</dd>
      <dt>s · ← / →</dt><dd>철학 렌즈의 주석 비교로 이동 · 해석 전환 (h / l도 가능)</dd>
      <dt>d · [ / ]</dt><dd>자형 분해·결합 / 이전·다음 부수</dd>
      <dt>r · Space · 1 / 2</dt><dd>복습 시작 / 답 확인 / 다시 연습·기억했어요</dd>
      <dt>Tab · Shift+Tab</dt><dd>다운로드를 포함한 다음·이전 조작으로 이동</dd>
    </dl>
  </details>;
}
