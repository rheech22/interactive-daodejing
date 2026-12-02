import { useId, type CSSProperties } from "react";
import type { WritingGlyph } from "../lib/writing-glyphs";

const strokeDuration = 380;
const strokeInterval = strokeDuration + 140;

export function writingDemoDuration(strokeCount: number) {
  return (strokeCount - 1) * strokeInterval + strokeDuration;
}

export function WritingStrokeDemo({ glyph, complete, guide = false }: {
  glyph: WritingGlyph; complete: boolean; guide?: boolean;
}) {
  const id = useId();
  const { outline, strokes } = glyph;
  return <svg className={guide ? "writing-demo writing-template" : "writing-demo"} viewBox="0 0 1024 1024" aria-hidden="true">
    {!complete && <defs>
      <clipPath id={id}>{outline.map(path => <path key={path} d={path} />)}</clipPath>
      {strokes.map(({ clip }, index) =>
        <clipPath key={clip} id={`${id}-${index}`}><path d={clip} clipRule="evenodd" /></clipPath>
      )}
    </defs>}
    <g transform="translate(0 900) scale(1 -1)" fill="currentColor">
      {complete && outline.map(path => <path key={path} d={path} />)}
      {!complete && <g clipPath={`url(#${id})`}>
        {strokes.map(({ path, width }, index) =>
          <g key={path} clipPath={`url(#${id}-${index})`}>
            <path className="writing-demo-stroke" d={path} pathLength={1}
              strokeWidth={width} style={{
                "--stroke-duration": `${strokeDuration}ms`,
                "--stroke-delay": `${index * strokeInterval}ms`,
              } as CSSProperties} />
          </g>
        )}
      </g>}
    </g>
  </svg>;
}
