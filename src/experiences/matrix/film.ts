// The shareable video: the scene inside the brand's social template.

import { CHARCOAL, ORANGE, WHITE } from './characters';
import { det, format, type Point } from './math';
import { MONO, drawArrow, drawCharacter, drawScene } from './scene';
import type { View } from '../../site';
import { cheerInLoop, current, viewFor, type State } from './store';

export type Format = {
  id: 'post' | 'reel';
  label: string;
  width: number;
  height: number;
  /** Middle of the header, top and size of the window onto space, and middle of the logo. */
  layout: { header: number; top: number; size: number; logo: number };
};

export const formats: Format[] = [
  { id: 'post', label: 'Post, 4:5', width: 1080, height: 1350, layout: { header: 104, top: 192, size: 960, logo: 1251 } },
  // Instagram covers the top and bottom of a reel with its own buttons, so the logo stays clear of them.
  { id: 'reel', label: 'Reel, 9:16', width: 1080, height: 1920, layout: { header: 340, top: 440, size: 920, logo: 1455 } },
];

export type Brand = { emblem: HTMLImageElement; lockup: HTMLImageElement };

/** Loads a logo with an explicit size, which some browsers need to draw an SVG on a canvas. */
async function loadLogo(name: string): Promise<HTMLImageElement> {
  const response = await fetch(`${import.meta.env.BASE_URL}logo/${name}.svg`);
  if (!response.ok) throw new Error(`The logo ${name} did not load`);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
  const [, , width, height] = svg.getAttribute('viewBox')!.split(' ').map(Number);
  svg.setAttribute('width', String(width * 3));
  svg.setAttribute('height', String(height * 3));
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await image.decode();
  return image;
}

export async function loadBrand(): Promise<Brand> {
  const [emblem, lockup] = await Promise.all([
    loadLogo('emblem'),
    loadLogo('lockup-horizontal'),
    document.fonts.load('40px "JetBrains Mono"'),
  ]);
  return { emblem, lockup };
}

function brackets(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  const lip = 14;
  ctx.beginPath();
  for (const side of [-1, 1]) {
    const edge = x + (side * width) / 2;
    ctx.moveTo(edge - side * lip, y - height / 2);
    ctx.lineTo(edge, y - height / 2);
    ctx.lineTo(edge, y + height / 2);
    ctx.lineTo(edge - side * lip, y + height / 2);
  }
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 4;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.stroke();
}

/** Draws one frame of the video at a moment in the loop, from 0 to 1. */
export function drawFrame(ctx: CanvasRenderingContext2D, { width, height, layout }: Format, state: State, view: View, time: number, brand: Brand) {
  const matrix = current({ ...state, free: null, time });
  const middle = width / 2;
  const { header, top, size, logo } = layout;
  ctx.fillStyle = CHARCOAL;
  ctx.fillRect(0, 0, width, height);

  if (view === 'numbers') {
    ctx.font = `400 46px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const left = middle - 190;
    [[matrix.a, matrix.c], [matrix.b, matrix.d]].forEach((row, r) => row.forEach((v, c) => {
      ctx.fillStyle = c ? WHITE : ORANGE;
      ctx.fillText(format(v), left - 5 + c * 170, header - 30 + r * 62);
    }));
    brackets(ctx, left + 11, header, 372, 128);
    // The determinant, beside the square whose area it is.
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = det(matrix) < 0 ? WHITE : ORANGE;
    ctx.fillRect(middle + 96, header - 28, 56, 56);
    ctx.globalAlpha = 1;
    ctx.fillStyle = WHITE;
    ctx.textAlign = 'left';
    ctx.fillText(format(det(matrix)), middle + 176, header + 2);
  } else {
    // The matrix without numbers: who goes where.
    const { pack } = state;
    const pairs = [[pack.x, pack.xHome, ORANGE], [pack.y, pack.yHome, WHITE]] as const;
    pairs.forEach(([from, to, colour], i) => {
      const x = middle + (i ? 210 : -210);
      const ends: Point[] = [{ x: x - 42, y: header }, { x: x + 38, y: header }];
      drawCharacter(ctx, from, x - 104, header, 2);
      drawArrow(ctx, ends[0], ends[1], colour, 7);
      drawCharacter(ctx, to, x + 100, header, 1.7);
    });
    brackets(ctx, middle, header, 820, 128);
  }

  ctx.save();
  ctx.translate(middle - size / 2, top);
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, 16);
  ctx.clip();
  drawScene(ctx, size, { ...state, drawing: false, matrix, view, range: viewFor(state.target), cheer: view === 'feel' ? cheerInLoop(time) : 1 });
  // The guide's watermark: the emblem in a corner at 15 to 20% opacity.
  ctx.globalAlpha = 0.18;
  const mark = 92;
  ctx.drawImage(brand.emblem, size - mark - 28, 28, mark, (mark * brand.emblem.height) / brand.emblem.width);
  ctx.restore();

  const logoHeight = 100;
  const logoWidth = (logoHeight * brand.lockup.width) / brand.lockup.height;
  ctx.drawImage(brand.lockup, middle - logoWidth / 2, logo - logoHeight / 2, logoWidth, logoHeight);
}
