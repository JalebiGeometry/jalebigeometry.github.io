// "Matrix as space transformer": the cat and the hen are the two basis vectors.
// Wherever they go, the grid and every animal on it goes too.

import { animals } from '../../lib/animals.js';

const UNIT = 80;
const LIMIT = 2.3; // how far a handle may travel, in grid units
const LOOP = 11000; // ms
const IDENTITY = { a: 1, b: 0, c: 0, d: 1 }; // cat at (a, b), hen at (c, d), y up

// Rows from top to bottom. The kitten and the chick mark where the piece ends.
const LAYOUT = [
  ['frog', 'mouse', 'kitten', 'bear', 'fox'],
  ['pig', 'owl', 'hen', 'dog', 'rabbit'],
  ['chick', 'penguin', 'tortoise', 'cat', 'elephant'],
  ['dog', 'rabbit', 'bear', 'frog', 'owl'],
  ['elephant', 'fox', 'pig', 'penguin', 'mouse'],
];

const gridPath = (reach) => {
  let d = '';
  for (let i = -reach; i <= reach; i++) {
    d += `M${i * UNIT} ${-reach * UNIT}V${reach * UNIT}M${-reach * UNIT} ${i * UNIT}H${reach * UNIT}`;
  }
  return d;
};

const residents = LAYOUT.flatMap((row, r) => row.map((name, c) => ({ name, x: c - 2, y: 2 - r })));
const handles = [
  { name: 'cat', colour: '#FF6B00', keys: ['a', 'b'], label: 'Cat. Arrow keys move it.' },
  { name: 'hen', colour: '#FFFFFF', keys: ['c', 'd'], label: 'Hen. Arrow keys move it.' },
];
// Handles are drawn last so that nothing covers them.
residents.sort((p, q) => handles.some((h) => h.name === p.name) - handles.some((h) => h.name === q.name));

/** Draws the piece into `svg` and wires up the buttons. Returns a cleanup function. */
export function mountSpace(svg, playButton, resetButton) {
  svg.innerHTML = `
    <path class="rest" d="${gridPath(3)}"/>
    <path class="lines" d="${gridPath(8)}"/>
    <g class="ghost" transform="translate(0 ${-2 * UNIT})">${animals.kitten}</g>
    <g class="ghost" transform="translate(${-2 * UNIT} 0)">${animals.chick}</g>
    <circle class="target" cy="${-2 * UNIT}" r="30" stroke="#FF6B00"/>
    <circle class="target" cx="${-2 * UNIT}" r="30" stroke="#FFFFFF"/>
    ${handles.map((h) => `<path class="arrow" stroke="${h.colour}"/>`).join('')}
    ${residents.map(({ name }) => {
      const handle = handles.find((h) => h.name === name);
      return handle
        ? `<g class="handle" tabindex="0" role="button" aria-roledescription="draggable point" aria-label="${handle.label}"><circle class="hit" r="32"/><g class="face">${animals[name]}</g></g>`
        : `<g><g class="face">${animals[name]}</g></g>`;
    }).join('')}`;

  const lines = svg.querySelector('.lines');
  const arrows = svg.querySelectorAll('.arrow');
  residents.forEach((resident, i) => {
    resident.face = svg.querySelectorAll('.face')[i];
    resident.node = resident.face.parentNode;
  });

  let matrix = { ...IDENTITY };

  /** Arrow from the origin to just short of the animal at (x, y), given its stretch. */
  function arrowPath(x, y, [p, q, r, s]) {
    const distance = Math.hypot(x, y);
    if (!distance) return '';
    // Radius, in the arrow's direction, of a circular face after stretching.
    const edge = (24 * Math.abs(p * s - q * r) * distance) / Math.hypot(s * x - r * y, p * y - q * x);
    const length = distance * UNIT - (edge || 0) - 6;
    if (length < 14) return '';
    const angle = Math.atan2(-y, x);
    const at = (r, turn) => `${(r * Math.cos(angle + turn)).toFixed(1)} ${(r * Math.sin(angle + turn)).toFixed(1)}`;
    const wing = (side) => {
      const r = Math.hypot(length - 9, 7);
      return at(r, side * Math.atan2(7, length - 9));
    };
    return `M0 0L${at(length, 0)}M${wing(1)}L${at(length, 0)}L${wing(-1)}`;
  }

  function render() {
    const { a, b, c, d } = matrix;
    // SVG's y axis points down, so the off-diagonal terms change sign.
    lines.setAttribute('transform', `matrix(${a} ${-b} ${-c} ${d} 0 0)`);
    // Faces stretch and shear with space but stay upright: remove the rotation
    // part of the matrix (polar decomposition) and keep the stretch.
    const turn = Math.atan2(b - c, a + d);
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const stretch = [a * cos + b * sin, b * cos - a * sin, c * cos + d * sin, d * cos - c * sin];
    const faceTransform = `matrix(${stretch[0]} ${-stretch[1]} ${-stretch[2]} ${stretch[3]} 0 0)`;
    for (const { x, y, node, face } of residents) {
      node.setAttribute('transform', `translate(${(a * x + c * y) * UNIT} ${-(b * x + d * y) * UNIT})`);
      face.setAttribute('transform', faceTransform);
    }
    arrows[0].setAttribute('d', arrowPath(a, b, stretch));
    arrows[1].setAttribute('d', arrowPath(c, d, stretch));
  }

  // Playback: a quarter turn and a doubling, there and back.
  const ease = (t) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;
  function pose(t) {
    const amount = t < 0.8 ? ease((t - 0.12) / 0.4) : 1 - ease((t - 0.8) / 0.2);
    const scale = 1 + amount;
    const turn = (amount * Math.PI) / 2;
    const cos = scale * Math.cos(turn);
    const sin = scale * Math.sin(turn);
    return { a: cos, b: sin, c: -sin, d: cos };
  }

  let playing = false;
  let visible = false;
  let elapsed = 0;
  let last = 0;
  let raf = 0;

  function tick(now) {
    elapsed = (elapsed + Math.min(50, now - last)) % LOOP;
    last = now;
    matrix = pose(elapsed / LOOP);
    render();
    raf = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(raf);
    if (playing && visible) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function setPlaying(on) {
    playing = on;
    playButton.textContent = on ? 'Pause' : 'Play';
    schedule();
  }

  let edited = false;
  function takeOver() {
    edited = true;
    setPlaying(false);
  }
  const togglePlay = () => {
    if (edited) elapsed = 0;
    edited = false;
    setPlaying(!playing);
  };
  playButton.addEventListener('click', togglePlay);
  const restore = () => {
    takeOver();
    matrix = { ...IDENTITY };
    render();
  };
  resetButton.addEventListener('click', restore);

  const clamp = (v) => Math.min(LIMIT, Math.max(-LIMIT, v));
  for (const { name, keys: [kx, ky] } of handles) {
    const { node } = residents.find((r) => r.name === name);
    const move = (x, y) => {
      matrix = { ...matrix, [kx]: clamp(x), [ky]: clamp(y) };
      render();
    };
    let offset = null;
    const locate = (e) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return { x: p.x / UNIT, y: -p.y / UNIT };
    };
    node.addEventListener('pointerdown', (e) => {
      takeOver();
      const p = locate(e);
      offset = { x: matrix[kx] - p.x, y: matrix[ky] - p.y };
      node.setPointerCapture(e.pointerId);
    });
    node.addEventListener('pointermove', (e) => {
      if (!offset) return;
      const p = locate(e);
      move(p.x + offset.x, p.y + offset.y);
    });
    const release = () => {
      if (!offset) return;
      offset = null;
      // Settle onto a nearby grid point.
      const snap = (v) => (Math.abs(v - Math.round(v)) < 0.15 ? Math.round(v) : v);
      move(snap(matrix[kx]), snap(matrix[ky]));
    };
    node.addEventListener('pointerup', release);
    node.addEventListener('pointercancel', release);
    node.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!step) return;
      e.preventDefault();
      takeOver();
      move(matrix[kx] + step[0] / 4, matrix[ky] + step[1] / 4);
    });
  }

  render();
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.3 });
  observer.observe(svg);
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);

  return () => {
    setPlaying(false);
    observer.disconnect();
    playButton.removeEventListener('click', togglePlay);
    resetButton.removeEventListener('click', restore);
    svg.replaceChildren();
  };
}
