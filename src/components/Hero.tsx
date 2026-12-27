import { useRef, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { t } from '../i18n';
import { coil } from '../lib/coil';
import type { Motion } from '../lib/useMotion';
import { MailLink } from './MailLink';
import { MotionBar } from './MotionBar';

const MAX_TWIST = 13; // degrees between neighbouring hexagons at 100

/** What the visitor is looking at, as they twist. */
function caption(value: number) {
  if (value < 8) return t.caption1;
  if (value < 45) return t.caption2;
  return t.caption3;
}

export function Hero({ motion }: { motion: Motion }) {
  const value = motion.value * 100;
  const grab = useRef<{ x: number; value: number } | null>(null);
  const { hexes, blades } = coil((value / 100) * MAX_TWIST);

  // Dragging across the figure does the same as the slider.
  const down = (e: PointerEvent<SVGSVGElement>) => {
    grab.current = { x: e.clientX, value };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!grab.current) return;
    motion.set((grab.current.value + ((e.clientX - grab.current.x) / e.currentTarget.clientWidth) * 160) / 100);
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
        <MotionBar motion={motion} label={t.caption2} />
        <div className="ways">
          <MailLink className="button">{t.thoughts}</MailLink>
          <Link className="button quiet" to="/catalog">{t.explore}</Link>
        </div>
      </div>
    </section>
  );
}
