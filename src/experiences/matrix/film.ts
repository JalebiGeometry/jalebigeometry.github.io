// The shareable video: the scene inside a 9:16 reel with the brand around it.

import { SITE_URL, catalog, type View } from '../../site';
import { CHARCOAL, ORANGE, WHITE, residentAt } from './characters';
import { between, format } from './math';
import { HEAD, MONO, drawArrow, drawCharacter, drawScene } from './scene';
import { cheerAt, progress, type State } from './store';

export const WIDTH = 1080;
export const HEIGHT = 1920;

/**
 * Where Instagram draws nothing over a reel, in pixels. Meta publishes margins for
 * ads only, so these take the widest of the margins that others have measured in the
 * app (December 2026): 297 above, 422 below, 86 left, 119 right. The column with the
 * like, comment and share buttons takes 227 on the right from 1150 down.
 */
export const SAFE = { top: 297, bottom: HEIGHT - 422, left: 86, right: WIDTH - 119, buttonsFrom: 1150, buttonsLeft: WIDTH - 227 };

// Everything is centred and stays inside SAFE. The window ends above the buttons,
// and what follows it is narrow enough to clear them.
const MIDDLE = WIDTH / 2;
const TITLE = 326; // middle of the title
const STAGE = { top: 378, size: 716 };
const MATRIX = 1238; // middle of the matrix
const SIGNATURE = 1440; // middle of the logo and the site name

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
    ...['400 40px "JetBrains Mono"', '700 40px "JetBrains Mono"', '700 40px Montserrat', '600 40px Montserrat'].map((font) => document.fonts.load(font)),
  ] as const);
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

/** The matrix with characters: who goes to whose place. */
function drawPictureMatrix(ctx: CanvasRenderingContext2D, { pack, targets: { feel } }: State) {
  const columns = [
    { stands: { x: 1, y: 0 }, goes: { x: feel.a, y: feel.b }, colour: ORANGE, x: MIDDLE - 90 },
    { stands: { x: 0, y: 1 }, goes: { x: feel.c, y: feel.d }, colour: WHITE, x: MIDDLE + 90 },
  ];
  for (const { stands, goes, colour, x } of columns) {
    [stands, goes].forEach((p, row) => {
      const { art, size = 1 } = residentAt(pack, p);
      drawCharacter(ctx, art, x, MATRIX + (row ? 66 : -58), 1.75 * size);
    });
    drawArrow(ctx, { x, y: MATRIX - 12 }, { x, y: MATRIX + 18 }, colour, 5);
  }
  brackets(ctx, MIDDLE, MATRIX, 380, 224);
}

/** The matrix with numbers, each column under the unit vector it moves. */
function drawNumberMatrix(ctx: CanvasRenderingContext2D, { targets: { numbers: m } }: State) {
  const columns = [
    { name: 'X unit vector', values: [m.a, m.b], colour: ORANGE, x: MIDDLE - 130 },
    { name: 'Y unit vector', values: [m.c, m.d], colour: WHITE, x: MIDDLE + 130 },
  ];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { name, values, colour, x } of columns) {
    ctx.fillStyle = colour;
    ctx.font = `600 28px ${HEAD}`;
    ctx.fillText(name, x, MATRIX - 88);
    ctx.font = `700 58px ${MONO}`;
    values.forEach((value, row) => ctx.fillText(format(value), x, MATRIX + (row ? 74 : 0)));
  }
  brackets(ctx, MIDDLE, MATRIX + 38, 480, 152);
}

/** Draws one frame of the video at a moment in the loop, from 0 to 1. */
export function drawFrame(ctx: CanvasRenderingContext2D, state: State, view: View, time: number, brand: Brand) {
  ctx.fillStyle = CHARCOAL;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const title = catalog.find(({ slug }) => slug === 'matrix')!.title;
  ctx.font = `700 50px ${HEAD}`;
  ctx.fillStyle = WHITE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, MIDDLE, TITLE, 2 * (SAFE.right - MIDDLE));

  const target = state.targets[view];
  const { top, size } = STAGE;
  ctx.save();
  ctx.translate(MIDDLE - size / 2, top);
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, 16);
  ctx.clip();
  drawScene(ctx, size, { target, matrix: between(target, progress(time)), pack: state.pack, view, cheer: cheerAt(time) });
  // The guide's watermark: the emblem in a corner at 15 to 20% opacity.
  ctx.globalAlpha = 0.18;
  const mark = 72;
  ctx.drawImage(brand.emblem, size - mark - 20, size - mark * 1.16 - 20, mark, (mark * brand.emblem.height) / brand.emblem.width);
  ctx.restore();

  if (view === 'numbers') drawNumberMatrix(ctx, state);
  else drawPictureMatrix(ctx, state);

  // Logo and site name, side by side.
  const logoHeight = 88;
  const logoWidth = (logoHeight * brand.lockup.width) / brand.lockup.height;
  const site = new URL(SITE_URL).hostname;
  ctx.font = `600 32px ${HEAD}`;
  const gap = 44; // the clear space that the guide asks for around the logo
  const left = MIDDLE - (logoWidth + gap + ctx.measureText(site).width) / 2;
  ctx.drawImage(brand.lockup, left, SIGNATURE - logoHeight / 2, logoWidth, logoHeight);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = WHITE;
  ctx.fillText(site, left + logoWidth + gap, SIGNATURE);
}
