import { useEffect, useState } from "react";
import { ShortcutGuide } from "./shortcut-guide";
import { ReaderPopup } from "./reader-popup";
import { rows } from "../lib/practice";

const standardMovement = new Map([
  ["Home", "0"], ["End", "$"], ["Ctrl+Home", "g"], ["Ctrl+End", "G"],
  ["ArrowLeft", "h"], ["ArrowRight", "l"], ["ArrowDown", "j"], ["ArrowUp", "k"],
]);

interface ReaderKeysProps {
  selected: string | null;
  openItem: (id: string | null) => void;
}

export function ReaderKeys({ selected, openItem }: ReaderKeysProps) {
  const [helpOpen, setHelpOpen] = useState(false);
  const [enabled, enable] = useState(true);
  useEffect(() => {
    function handle(event: KeyboardEvent) {
      const target = event.target;
      if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey ||
        !(target instanceof HTMLElement) || target.isContentEditable || target.closest('textarea, select, input:not([type=radio]):not([type=checkbox])')) return;
      const movement = standardMovement.get(event.ctrlKey ? `Ctrl+${event.key}` : event.key);
      if (event.ctrlKey && !movement) return;
      if (!enabled && !movement) return;
      if (movement && (event.shiftKey || target.matches("input"))) return;
      const key = movement ?? event.key;
      if (helpOpen) {
        if (key === "?") {
          event.preventDefault();
          if (!event.repeat) setHelpOpen(false);
        }
        return;
      }
      const dialog = document.querySelector(".practice dialog[open]") ?? target.closest(".inline-practice");
      if (dialog && (dialog.matches("dialog") || [" ", "1", "2"].includes(key))) {
        const action = ({ " ": "reveal", "1": "again", "2": "good" } as Record<string,string>)[key];
        if (!action || (key === " " && target.matches("button"))) return;
        const button = dialog.querySelector<HTMLButtonElement>(`[data-action="${action}"]`);
        if (button) { event.preventDefault(); if (!event.repeat) button.click(); }
        return;
      }
      const popup = target.closest(".reader-popup");
      if (popup && !["h", "j", "k", "l", "0", "$", "g", "G", "d", "[", "]"].includes(key)) return;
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
        const due = document.querySelector<HTMLButtonElement>("#start-practice");
        const repeat = document.querySelector<HTMLButtonElement>("#repeat-practice");
        if (due) due.click();
        else if (repeat) repeat.click();
        else document.querySelector<HTMLButtonElement>(".inline-practice button")?.focus();
      } else if (key === "?") {
        if (!event.repeat) setHelpOpen(true);
      } else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [enabled, helpOpen, selected, openItem]);

  return <>
    <button className="keyboard-help" id="help-trigger" aria-label="키보드 도움말" title="키보드 도움말 (?)"
      aria-haspopup="dialog" aria-expanded={helpOpen} onClick={() => setHelpOpen(true)}>?</button>
    {helpOpen && <ReaderPopup triggerId="help-trigger" label="키보드 도움말" id="shortcut-help" close={() => setHelpOpen(false)}>
      <h2>키보드 도움말</h2>
      <ShortcutGuide />
      <label className="shortcut-setting"><input type="checkbox" checked={enabled} onChange={e => enable(e.target.checked)} /> 한 글자 단축키 사용</label>
    </ReaderPopup>}
  </>;
}
