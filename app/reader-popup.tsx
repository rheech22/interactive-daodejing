import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function ReaderPopup({ triggerId, label, id, close, children }: {
  triggerId: string;
  label: string;
  id: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function dismiss() {
    const dialog = ref.current;
    if (!dialog?.open || dialog.hasAttribute("data-closing")) return;

    dialog.setAttribute("data-closing", "");
    const transitions = dialog.getAnimations();
    if (transitions.length) await Promise.allSettled(transitions.map(transition => transition.finished));
    if (!dialog.isConnected || !dialog.open) return;

    dialog.close();
    document.getElementById(triggerId)?.focus({ preventScroll: true });
    close();
  }

  return <dialog ref={ref} id={id} className="reader-popup" aria-label={label}
    onCancel={event => { event.preventDefault(); dismiss(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dismiss();
    }}>
    <button className="close" aria-label={`${label} 닫기`} onClick={dismiss}><X size={18} /></button>
    {children}
  </dialog>;
}
