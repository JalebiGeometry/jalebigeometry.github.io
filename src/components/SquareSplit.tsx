import { useRef, useState, type PointerEvent } from 'react';
import { t } from '../i18n';
import { HexSlider } from './HexSlider';

const WHOLE = 10; // a + b
const SIDE = 440;
const UNIT = SIDE / WHOLE;

/** At most two decimals, without the noise of binary fractions. */
const tidy = (value: number) => Number(value.toFixed(2));

/** (a + b)² as a square cut twice. Dragging the crossing point changes a and b. */
export function SquareSplit() {
  const [a, setA] = useState(6);
  const b = tidy(WHOLE - a);
  const svg = useRef<SVGSVGElement>(null);

  const drag = (e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    const value = Math.min(WHOLE, Math.max(0, (p.x + p.y) / 2 / UNIT));
    setA(Number(value.toFixed(1)));
  };

  const parts = [
    { name: 'a²', x: 0, y: 0, w: a, h: a, kind: 'aa' },
    { name: 'ab', x: a, y: 0, w: b, h: a, kind: 'ab' },
    { name: 'ab', x: 0, y: a, w: a, h: b, kind: 'ab' },
    { name: 'b²', x: a, y: a, w: b, h: b, kind: 'bb' },
  ];
  const sides = [{ name: 'a', from: 0, size: a }, { name: 'b', from: a, size: b }];

  return (
    <div className="square-split">
      <svg ref={svg} viewBox="-52 -48 500 500" role="img" aria-label={`(${a} + ${b})² = ${tidy(a * a)} + 2 × ${tidy(a * b)} + ${tidy(b * b)}`}>
        {parts.map(({ name, x, y, w, h, kind }, i) => {
          const least = Math.min(w, h) * UNIT;
          const size = 18 + least * 0.13;
          return (
            <g key={i} className={kind}>
              <rect x={x * UNIT} y={y * UNIT} width={w * UNIT} height={h * UNIT} />
              {least > 50 && (
                <g transform={`translate(${(x + w / 2) * UNIT} ${(y + h / 2) * UNIT})`}>
                  <text y={-size * 0.42} fontSize={size}>{name}</text>
                  <text className="value" y={size * 0.6} fontSize={Math.max(14, size * 0.55)}>{tidy(w * h)}</text>
                </g>
              )}
            </g>
          );
        })}
        <g className="sides">
          {sides.filter(({ size }) => size > 0.9).map(({ name, from, size }) => {
            const middle = (from + size / 2) * UNIT;
            return [[middle, -28], [-26, middle]].map(([x, y], i) => (
              <g key={name + i} transform={`translate(${x} ${y})`}>
                <text x={i ? 0 : -14} y={i ? -11 : 0}>{name}</text>
                <text className="value" x={i ? 0 : 14} y={i ? 11 : 0}>{size}</text>
              </g>
            ));
          })}
        </g>
        <g className="grip" transform={`translate(${a * UNIT} ${a * UNIT})`} onPointerMove={drag}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}>
          <circle r="40" fill="transparent" />
          <path d="M0-22L19-11V11L0 22L-19 11V-11Z" />
        </g>
      </svg>
      <div className="number-line">
        <HexSlider label={t.squareText} max={WHOLE} step={0.1} value={a} onChange={setA} />
        <ol aria-hidden="true">
          {Array.from({ length: WHOLE + 1 }, (_, i) => <li key={i}>{i}</li>)}
        </ol>
      </div>
    </div>
  );
}
