import { HanjaText } from "./hanja-text";
import { AnnotatedText } from "./hanja-notes";
import type { PhoneticFamily, RadicalVariant } from "../data/radical-families";

export function RadicalSimulator({ family, variant, choose }: { family: PhoneticFamily; variant: RadicalVariant; choose: (variant: RadicalVariant) => void }) {
  const { phonetic } = family;

  return <section className="simulator" aria-label="부수 교체 시뮬레이터">
    <p>음부 <strong><AnnotatedText text={phonetic} /></strong>를 고정하고 왼쪽 부수를 바꿔 보세요.</p>
    <fieldset aria-label="부수 교체">
      {family.variants.map(option => <label key={option.char}>
        <input type="radio" name="radical" checked={variant === option} onChange={() => choose(option)} />
        <span><HanjaText text={option.radical} />({option.radicalName})</span>
      </label>)}
    </fieldset>
  </section>;
}
