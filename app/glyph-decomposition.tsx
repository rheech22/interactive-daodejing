import { useEffect, useRef } from "react";
import chapterOneDiagrams from "../public/glyphs/chapter-one.json";
import chapterTwoDiagrams from "../public/glyphs/chapter-two.json";

interface GlyphParts {
  labels: string[];
  paths: string[];
}

export const glyphParts: Record<string, GlyphParts> = {
  ...chapterOneDiagrams,
  ...chapterTwoDiagrams,
};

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

export function GlyphDecomposition({ char }: { char: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const parts = glyphParts[char];
  useEffect(() => {
    const element = svg.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) play(element);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [char]);
  if (!parts) return <span className="plain-glyph">{char}</span>;

  return <button type="button" className="glyph-replay" aria-label={`${char} 자형 분해 다시 보기`}
      onClick={() => { if (svg.current) play(svg.current); }}>
      <svg ref={svg} viewBox="-550 -50 2124 1124" aria-hidden="true">
      <g transform="translate(0 900) scale(1 -1)">
        {parts.paths.map((path, index) =>
          <path key={index} d={path} className={index === 0 ? "first-part" : "second-part"} />)}
      </g>
      </svg>
    </button>;
}
