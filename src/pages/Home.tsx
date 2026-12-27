import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { CoilStrip } from '../components/CoilStrip';
import { HexSlider } from '../components/HexSlider';
import { ShareLink } from '../components/ShareLink';
import { TreeShadow } from '../components/TreeShadow';
import { coil } from '../lib/coil';
import { usePageTitle } from '../lib/usePageTitle';
import { FEEDBACK_EMAIL, home } from '../site';

const REST = 62; // where the slider settles, out of 100
const MAX_TWIST = 13; // degrees between neighbouring hexagons at 100

function Hero() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(still ? REST : 0);
  const intro = useRef(0);
  const grab = useRef<{ x: number; value: number } | null>(null);
  const { hexes, arms } = coil((value / 100) * MAX_TWIST);

  // On arrival the grid coils up once.
  useEffect(() => {
    if (still) return;
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 2600);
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
        <path className="hexes" d={hexes} />
        <path className="arms" d={arms} />
      </svg>
      <div className="hero-copy">
        <h1>Making geometry as welcoming as a jalebi</h1>
        <p>Feel an idea first. Then use it to solve real problems.</p>
        <Link className="button" to="/catalog">Open the Catalog</Link>
        <HexSlider label="Twist the hexagons into a spiral" value={value} onChange={twist} />
      </div>
    </section>
  );
}

export function Home() {
  usePageTitle(home.title);
  return (
    <>
      <Hero />

      <section className="idea">
        <h2>Why Wasn’t It Taught This Way?</h2>
        <div className="argument">
          <p>Students learn the steps and pass the exam. Then a real problem arrives, and nothing tells them which idea fits it.</p>
          <p>We want to move the syllabus from method to meaning, so that students can feel what an idea does and reach for it on their own.</p>
        </div>
        <CoilStrip />
        <div className="points">
          <div><h3>Nothing to Translate</h3><p>No voiceover and no subtitles. Every piece reads the same in every language.</p></div>
          <div><h3>Meaning Before Method</h3><p>What an idea does, and where it applies, come before how to calculate it.</p></div>
          <div><h3>Only When It’s Ready</h3><p>No daily posts. A new piece appears when it is worth stopping for.</p></div>
        </div>
      </section>

      <section className="real-life">
        <h2>From an Idea to a Real Problem</h2>
        <p>How tall is the tree? Move the sun, and let your own shadow measure it.</p>
        <TreeShadow />
      </section>

      <section className="share">
        <h2>What Should Every Student Get to Feel?</h2>
        <div>
          <p>Tell us which idea you wish you had been shown, not told.</p>
          <ShareLink className="button dark">Share Your Thoughts</ShareLink>
          <p className="address">{FEEDBACK_EMAIL}</p>
        </div>
      </section>
    </>
  );
}
