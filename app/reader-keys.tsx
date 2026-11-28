import { useEffect, useState } from "react";
import { rows } from "../lib/practice";

interface ReaderKeysProps {
  selected: string | null;
  openItem: (id: string | null) => void;
}

export function ReaderKeys({ selected, openItem }: ReaderKeysProps) {
  const [enabled, enable] = useState(true);
  useEffect(() => {
    function handle(event: KeyboardEvent) {
      const target = event.target;
      if (!enabled || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
        !(target instanceof HTMLElement) || target.isContentEditable || target.closest('textarea, select, input:not([type=radio]):not([type=checkbox])')) return;
      const key = event.key;
      const dialog = document.querySelector(".practice dialog[open]");
      if (dialog) {
        const action = ({ " ": "reveal", "1": "again", "2": "good" } as Record<string,string>)[key];
        if (!action || (key === " " && target.matches("button"))) return;
        const button = dialog.querySelector<HTMLButtonElement>(`[data-action="${action}"]`);
        if (button) { event.preventDefault(); if (!event.repeat) button.click(); }
        return;
      }
      const popup = target.closest(".reader-popup");
      if (popup && !["h", "j", "k", "l", "d", "[", "]"].includes(key)) return;
      const focusToken = target.closest<HTMLButtonElement>(".verse button[id^=token-]");
      const cursor = focusToken?.id.replace("token-", "") || selected ||
        (target.matches(".number") ? target.id.replace("row-", "") + "-0" : null);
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
          col = Math.max(0, Math.min(rows[row - 1].length, col));
        }
        const id = row + "-" + col;
        if (popup) {
          if (id !== selected) openItem(id);
        } else {
          const destination = col === 0 ? document.getElementById(`row-${row}`) : token(id);
          destination?.focus();
        }
      } else if (key === "Escape" && selected) {
        token(selected)?.focus(); openItem(null);
      } else if (key === "d") {
        document.querySelector<HTMLButtonElement>(".glyph-replay")?.click();
      } else if (key === "[" || key === "]") {
        const options = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="radical"]'));
        const current = options.findIndex(option => option.checked);
        if (current >= 0) options[(current + (key === "]" ? 1 : -1) + options.length) % options.length].click();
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
  }, [enabled, selected, openItem]);

  return <details className="keyboard-help">
    <summary aria-label="키보드 도움말" title="키보드 도움말 (?)"><span aria-hidden="true">?</span></summary>
    <div className="keyboard-help-panel">
    <strong>키보드 도움말</strong>
    <label><input type="checkbox" checked={enabled} onChange={e => enable(e.target.checked)} /> 한 글자 단축키 사용</label>
    <dl>
      <dt>h / l · j / k</dt><dd>행 번호와 글자 사이 좌우 이동 / 아래·위 행 (팝업에서도 이동)</dd>
      <dt>0 / $ · g / G</dt><dd>행의 처음·끝 / 장의 처음·끝</dd>
      <dt>Enter · Esc</dt><dd>행 번호 또는 글자의 풀이 열기 / 풀이 또는 복습 닫기</dd>
      <dt>d · [ / ]</dt><dd>자형 분해 다시 보기 / 이전·다음 부수</dd>
      <dt>r · Space · 1 / 2</dt><dd>복습 시작 / 답 확인 / 다시 연습·기억했어요</dd>
      <dt>Tab · Shift+Tab</dt><dd>다음·이전 조작으로 이동</dd>
    </dl>
    </div>
  </details>;
}
