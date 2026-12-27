// The signature motif: nested hexagons, each turned a little more than the one
// around it. With no twist they are a rigid grid; twisted, they coil into a jalebi.

const COS30 = Math.cos(Math.PI / 6);
const MAX_TWIST = 13; // degrees between neighbouring hexagons

/** Path data for a coil of hexagons with the given twist, in degrees per step. */
function coil(twist, { radius = 98, shrink = 0.925, count = 38 } = {}) {
  const step = (twist * Math.PI) / 180;
  // Beyond a small twist, shrink just enough to keep each hexagon inside its parent.
  const scale = Math.min(shrink, COS30 / Math.cos(Math.PI / 6 - step));
  const arms = Array.from({ length: 6 }, () => []);
  let hexes = '';
  for (let i = 0, r = radius; i < count; i++, r *= scale) {
    const points = arms.map((arm, k) => {
      const a = (k * Math.PI) / 3 + i * step;
      const p = `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
      arm.push(p);
      return p;
    });
    hexes += `M${points.join('L')}Z`;
  }
  // Two opposite arms, as in the logo.
  return { hexes, arms: [arms[0], arms[3]].map((arm) => `M${arm.join('L')}`).join('') };
}

const figure = document.getElementById('coil');
const slider = document.getElementById('twist');
const [hexPath, armPath] = figure.querySelectorAll('path');

function draw(value) {
  const { hexes, arms } = coil((value / 100) * MAX_TWIST);
  hexPath.setAttribute('d', hexes);
  armPath.setAttribute('d', arms);
}

let intro = 0;
function set(value) {
  cancelAnimationFrame(intro);
  slider.value = value;
  draw(+slider.value);
}

slider.addEventListener('input', () => set(slider.value));

// Dragging across the figure does the same as the slider.
let grab = null;
figure.addEventListener('pointerdown', (e) => {
  grab = { x: e.clientX, value: +slider.value };
  figure.setPointerCapture(e.pointerId);
});
figure.addEventListener('pointermove', (e) => {
  if (grab) set(grab.value + ((e.clientX - grab.x) / figure.clientWidth) * 160);
});
for (const end of ['pointerup', 'pointercancel']) figure.addEventListener(end, () => { grab = null; });

// On arrival the grid coils up once.
const rest = +slider.defaultValue;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  draw(rest);
} else {
  const start = performance.now();
  const frame = (now) => {
    const t = Math.min(1, Math.max(0, now - start) / 2600);
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    slider.value = rest * eased;
    draw(rest * eased);
    if (t < 1) intro = requestAnimationFrame(frame);
  };
  draw(0);
  intro = requestAnimationFrame(frame);
}

// The same coil as a sequence of stills, from grid to jalebi.
const strip = document.getElementById('strip');
function drawStrip() {
  const shown = strip.clientWidth < 700 ? 3 : 6;
  if (strip.childElementCount === shown) return;
  const cell = 212;
  strip.setAttribute('viewBox', `0 0 ${cell * shown - 12} 200`);
  strip.innerHTML = Array.from({ length: shown }, (_, i) => {
    const { hexes, arms } = coil((i / (shown - 1)) * 10, { shrink: 0.88, count: 22 });
    return `<g transform="translate(${100 + i * cell} 100)"><path class="hexes" d="${hexes}"/><path class="arms" d="${arms}"/></g>`;
  }).join('');
}
new ResizeObserver(drawStrip).observe(strip);
