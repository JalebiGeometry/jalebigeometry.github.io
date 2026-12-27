import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { t } from '../i18n';
import { coil } from '../lib/coil';
import { HexSlider } from './HexSlider';
import { MailLink } from './MailLink';

const REST = 62; // where the slider settles, out of 100
const MAX_TWIST = 13; // degrees between neighbouring hexagons at 100

/** What the visitor is looking at, as they twist. */
function caption(value: number) {
  if (value < 8) return t.caption1;
  if (value < 45) return t.caption2;
  return t.caption3;
}

export function Hero() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(still ? REST : 0);
  const intro = useRef(0);
  const grab = useRef<{ x: number; value: number } | null>(null);
  const { hexes, blades } = coil((value / 100) * MAX_TWIST);

  // On arrival the grid coils up once.
  useEffect(() => {
    if (still) return;
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 3200);
      setValue(REST * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
      if (t < 1) intro.current = requestAnimationFrame(frame);
    };
    intro.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(intro.current);
  }, [still]);

  const twist = (next: number) => {
    cancelAnimationFrame(intro.current);
    setValue(Math.min(100, Math.max(0, next)));
  };

  // Dragging across the figure does the same as the slider.
  const down = (e: PointerEvent<SVGSVGElement>) => {
    grab.current = { x: e.clientX, value };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!grab.current) return;
    twist(grab.current.value + ((e.clientX - grab.current.x) / e.currentTarget.clientWidth) * 160);
  };
  const up = () => { grab.current = null; };

  return (
    <section className="hero">
      <svg className="coil" viewBox="-100 -100 200 200" aria-hidden="true"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <path className="blades" d={blades} />
        <path className="hexes" d={hexes} />
      </svg>
      <div className="hero-copy">
        <h1>{t.heroTitle}</h1>
        <p className="caption">{caption(value)}</p>
        <HexSlider label={t.caption2} value={value} onChange={twist} />
        <div className="ways">
          <MailLink className="button">{t.thoughts}</MailLink>
          <Link className="button quiet" to="/catalog">{t.explore}</Link>
        </div>
      </div>
    </section>
  );
}
