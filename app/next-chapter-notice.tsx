"use client";

import { useState } from "react";
import { ReaderPopup } from "./reader-popup";

export function NextChapterNotice({ chapter }: { chapter: number }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="page-margin next" id="next-chapter"
      aria-label={`다음 장: 제${chapter}장`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <span>{`제${chapter}장`}</span>
    </button>
    {open && <ReaderPopup id="next-chapter-notice" triggerId="next-chapter"
      label={`제${chapter}장 안내`} close={() => setOpen(false)}>
      <p>{`제${chapter}장은 준비 중이에요.`}</p>
    </ReaderPopup>}
  </>;
}
