import { useRef, useState, type PointerEvent } from 'react';
import { HexSlider } from './HexSlider';

const SIDE = 440;
const MIN = 0.22;
const MAX = 0.78;

/** (a + b)² as a square cut twice. Dragging the crossing point changes a and b. */
export function SquareSplit() {
  const [split, setSplit] = useState(0.64);
  const svg = useRef<SVGSVGElement>(null);
  const a = split * SIDE;
  const b = SIDE - a;

  const drag = (e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    setSplit(Math.min(MAX, Math.max(MIN, (p.x + p.y) / 2 / SIDE)));
  };

  const parts = [
    { name: 'a²', x: 0, y: 0, w: a, h: a, kind: 'aa' },
    { name: 'ab', x: a, y: 0, w: b, h: a, kind: 'ab' },
    { name: 'ab', x: 0, y: a, w: a, h: b, kind: 'ab' },
    { name: 'b²', x: a, y: a, w: b, h: b, kind: 'bb' },
  ];

  return (
    <div className="square-split">
      <svg ref={svg} viewBox="-48 -48 500 500" role="img"
        aria-label="A square cut into four parts: a squared, b squared, and two rectangles of a times b.">
        {parts.map(({ name, x, y, w, h, kind }, i) => (
          <g key={i} className={kind}>
            <rect x={x} y={y} width={w} height={h} />
            <text x={x + w / 2} y={y + h / 2} fontSize={18 + Math.min(w, h) * 0.16}>{name}</text>
          </g>
        ))}
        <g className="sides">
          <text x={a / 2} y={-24}>a</text>
          <text x={a + b / 2} y={-24}>b</text>
          <text x={-24} y={a / 2}>a</text>
          <text x={-24} y={a + b / 2}>b</text>
        </g>
        <g className="grip" transform={`translate(${a} ${a})`} onPointerMove={drag}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}>
          <circle r="40" fill="transparent" />
          <path d="M0-22L19-11V11L0 22L-19 11V-11Z" />
        </g>
      </svg>
      <HexSlider label="Move the cut" min={MIN} max={MAX} value={split} onChange={setSplit} />
    </div>
  );
}
