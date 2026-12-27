import { t } from '../i18n';
import type { Motion } from '../lib/useMotion';
import { SquareSplit, WHOLE, lengthOf, tidy } from './SquareSplit';

/** A formula, what it comes to, and the square that shows why. */
export function Memorise({ motion }: { motion: Motion }) {
  const a = lengthOf(motion);
  const b = tidy(WHOLE - a);
  return (
    <section id="square" data-section className="memorise">
      <div>
        <h2>{t.squareTitle}</h2>
        <div className="formula" role="img" aria-label={`(a + b)² = a² + 2ab + b². ${WHOLE}² = ${tidy(a * a)} + ${tidy(2 * a * b)} + ${tidy(b * b)}`}>
          <span>(a + b)²</span><span>=</span><b className="aa">a²</b><span>+</span><b className="ab">2ab</b><span>+</span><b className="bb">b²</b>
          <i>{WHOLE}²</i><i>=</i><i>{tidy(a * a)}</i><i>+</i><i>{tidy(2 * a * b)}</i><i>+</i><i>{tidy(b * b)}</i>
        </div>
        <p>{t.squareText}</p>
      </div>
      <SquareSplit motion={motion} />
    </section>
  );
}
