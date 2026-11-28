import { AnnotatedText } from "./hanja-notes";
import { useEffect, useRef, type RefObject } from "react";
import diagrams from "../public/glyphs/chapter-one.json";

interface GlyphParts {
  labels: string[];
  paths: string[];
}

export const glyphParts: Record<string, GlyphParts> = diagrams;

function play(svg: SVGSVGElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  svg.querySelectorAll("path").forEach((path, index) => {
    path.getAnimations().forEach(animation => animation.cancel());
    const apart = `translateX(${index === 0 ? -475 : 475}px)`;
    path.animate([
      { transform: "none" },
      { transform: apart, offset: reduced ? 0 : 0.3 },
      { transform: apart, offset: reduced ? 1 : 0.7 },
      { transform: "none" },
    ], { duration: 1100, easing: "ease-in-out" });
  });
}

export function GlyphDecomposition({ char, introPlayed }: { char: string; introPlayed: RefObject<boolean> }) {
  const svg = useRef<SVGSVGElement>(null);
  const parts = glyphParts[char];
  useEffect(() => {
    const element = svg.current;
    if (!element || introPlayed.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (introPlayed.current) return;
      introPlayed.current = true;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) play(element);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [char, introPlayed]);
  if (!parts) return null;

  return <section className="simulator" aria-label="자형 분해기">
    <h2>자형 분해기</h2>
    <button type="button" className="glyph-replay" aria-label={`${char} 자형 분해 다시 보기`}
      onClick={() => { introPlayed.current = true; if (svg.current) play(svg.current); }}>
      <svg ref={svg} viewBox="-550 -50 2124 1124" aria-hidden="true">
      <g transform="translate(0 900) scale(1 -1)">
        {parts.paths.map((path, index) =>
          <path key={index} d={path} className={index === 0 ? "first-part" : "second-part"} />)}
      </g>
      </svg>
    </button>
    <p><AnnotatedText text={parts.labels.join(" + ")} /></p>
  </section>;
}
