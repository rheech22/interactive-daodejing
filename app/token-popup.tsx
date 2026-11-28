import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function TokenPopup({ tokenId, close, children }: {
  tokenId: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const panel = ref.current;
    const token = document.getElementById("token-" + tokenId);
    if (!panel || !token) return;

    function position() {
      if (!panel || !token) return;
      const anchor = token.getBoundingClientRect();
      const margin = 8;
      const below = window.innerHeight - anchor.bottom - margin * 2;
      const above = anchor.top - margin * 2;
      const placeAbove = below < Math.min(panel.scrollHeight, 360) && above > below;
      panel.style.maxHeight = Math.max(80, placeAbove ? above : below) + "px";
      panel.style.left = Math.max(margin, Math.min(anchor.left, window.innerWidth - panel.offsetWidth - margin)) + "px";
      const top = placeAbove ? anchor.top - margin - panel.offsetHeight : anchor.bottom + margin;
      panel.style.top = Math.max(margin, Math.min(top, window.innerHeight - panel.offsetHeight - margin)) + "px";
    }
    position();
    panel.focus({ preventScroll: true });
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(document.body);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, [tokenId]);

  useLayoutEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest("#token-popup, .verse button, .lenses")) close();
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [close]);

  function returnToToken() {
    document.getElementById("token-" + tokenId)?.focus({ preventScroll: true });
    close();
  }
  return <aside ref={ref} id="token-popup" role="dialog" aria-label="글자 풀이" tabIndex={-1}
    onKeyDown={event => {
      if (event.key === "Escape") {
        event.stopPropagation();
        returnToToken();
      }
    }}>
    <button className="close" aria-label="풀이 닫기" onClick={returnToToken}><X size={18} /></button>
    {children}
  </aside>;
}
