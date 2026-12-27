import { useEffect, useRef } from 'react';
import type { ExperienceProps } from "..";
import { animals } from '../../lib/animals.js';
import { mountSpace } from './space.js';
import './matrix.css';

// The matrix itself, without numbers: cat to kitten, hen to chick.
const KEY = ([['cat', 'kitten', '#FF6B00'], ['hen', 'chick', '#FFFFFF']] as const)
  .map(([from, to, colour], i) => `
    <g transform="translate(0 ${44 + i * 88})">
      <g transform="translate(36 0) scale(1.4)">${animals[from]}</g>
      <path class="arrow" stroke="${colour}" d="M84 0H152M141-9L152 0L141 9"/>
      <g transform="translate(200 0) scale(1.4)">${animals[to]}</g>
    </g>`).join('');

export default function MatrixExperience(_: ExperienceProps) {
  const svg = useRef<SVGSVGElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const reset = useRef<HTMLButtonElement>(null);
  useEffect(() => mountSpace(svg.current, play.current, reset.current), []);

  return (
    <section className="piece">
      <div className="piece-copy">
        <h1>Matrix as Space Transformer</h1>
        <p>Drag the cat. Drag the hen. All of space follows.</p>
        <svg className="key" viewBox="0 0 240 176" role="img"
          aria-label="The cat moves to the kitten's place. The hen moves to the chick's place."
          dangerouslySetInnerHTML={{ __html: KEY }} />
        <div className="controls">
          <button ref={play} className="button play" type="button" />
          <button ref={reset} className="button quiet" type="button">Reset</button>
        </div>
      </div>
      <svg ref={svg} className="space" viewBox="-216 -216 432 432" role="group"
        aria-label="A grid of animals that turns and stretches as the cat and the hen move" />
    </section>
  );
}
