// The shareable video: a 9:16 reel with the logo, the matrix and the title above the scene.

import { language, t } from '../../i18n';
import { SITE_URL, type View } from '../../site';
import { residentAt } from './characters';
import { between, format } from './math';
import { HEAD, MONO, drawArrow, drawCharacter, drawScene } from './scene';
import { cheerAt, progress, type State } from './store';
import { themes, type Theme, type ThemeName } from './theme';

export const WIDTH = 1080;
export const HEIGHT = 1920;

/**
 * The areas from top to bottom, in pixels. The strips are only as tall as a phone's
 * camera cut-out and home bar.
 *
 * Instagram draws over a reel too. By the measurements that others have published
 * (December 2026) its labels cover the top 270, its caption the last 440 or so, and its
 * buttons the right 120 from 1130 down. So the matrix and the title start below the
 * labels, and SPACE keeps every place a unit vector can go to clear of all three.
 */
const BAR = { top: 140, bottom: 290 }; // the logo and the site name
const HEADLINE = { top: 308, height: 212 }; // the matrix and the title
const STAGE = { top: 548, bottom: 1824 };
const SPACE = { x: 500, y: 456, unit: 180 }; // the centre of space within the stage
const LEFT = 78;
const RIGHT = 964;
const TITLE = { left: 424, size: 74 };

/** Loads a theme's logo with an explicit size, which some browsers need to draw an SVG on a canvas. */
export async function loadLogo(theme: ThemeName): Promise<HTMLImageElement> {
  const name = themes[theme].lockup;
  const response = await fetch(`${import.meta.env.BASE_URL}logo/${name}.svg`);
  if (!response.ok) throw new Error(`The logo ${name} did not load`);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
  const [, , width, height] = svg.getAttribute('viewBox')!.split(' ').map(Number);
  svg.setAttribute('width', String(width * 3));
  svg.setAttribute('height', String(height * 3));
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await Promise.all([
    image.decode(),
    ...['400 40px "JetBrains Mono"', '700 40px "JetBrains Mono"', '700 40px Montserrat', '600 40px Montserrat'].map((font) => document.fonts.load(font, `A${t.matrixTitle}`)),
  ]);
  return image;
}

function brackets(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, colour: string) {
  const lip = height * 0.075;
  ctx.beginPath();
  for (const [edge, side] of [[x, 1], [x + width, -1]]) {
    ctx.moveTo(edge + side * lip, y);
    ctx.lineTo(edge, y);
    ctx.lineTo(edge, y + height);
    ctx.lineTo(edge + side * lip, y + height);
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.stroke();
}

/** The matrix: who goes to whose place, or each unit vector's numbers in its own colour. */
function drawMatrix(ctx: CanvasRenderingContext2D, { pack, targets }: State, view: View, theme: Theme) {
  const { top, height } = HEADLINE;
  const { orange, second, dark } = theme.tones;
  const width = height * 1.42;
  const m = targets[view];
  const columns = [
    { stands: { x: 1, y: 0 }, goes: { x: m.a, y: m.b }, colour: orange, ink: dark, x: LEFT + width * 0.28 },
    { stands: { x: 0, y: 1 }, goes: { x: m.c, y: m.d }, colour: second, ink: theme.onSecond, x: LEFT + width * 0.72 },
  ];
  brackets(ctx, LEFT, top, width, height, second);

  if (view === 'feel') {
    for (const { stands, goes, colour, x } of columns) {
      for (const [p, y] of [[stands, 0.25], [goes, 0.79]] as const) {
        const { art, size = 1 } = residentAt(pack, p);
        drawCharacter(ctx, art, theme, x, top + height * y, 1.65 * size);
      }
      drawArrow(ctx, { x, y: top + height * 0.46 }, { x, y: top + height * 0.58 }, colour, 6);
    }
    return;
  }

  const box = width * 0.39;
  const longest = Math.max(...[m.a, m.b, m.c, m.d].map((value) => format(value).length));
  ctx.font = `700 ${Math.min(68, (box - 12) / (longest * 0.6))}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { goes, colour, ink, x } of columns) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(x - box / 2, top + 11, box, height - 22, 14);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.fillText(format(goes.x), x, top + height * 0.32);
    ctx.fillText(format(goes.y), x, top + height * 0.71);
  }
}

/** The pieces between which a title may break. Chinese and Japanese have no spaces to break at. */
function piecesOf(title: string) {
  if (title.includes(' ')) return title.split(/(?<= )/);
  return Array.from(new Intl.Segmenter(language.code, { granularity: 'word' }).segment(title), ({ segment }) => segment);
}

function linesOf(ctx: CanvasRenderingContext2D, pieces: string[], width: number) {
  const lines: string[] = [];
  for (const piece of pieces) {
    const longer = (lines.at(-1) ?? '') + piece;
    if (lines.length && ctx.measureText(longer.trimEnd()).width <= width) lines[lines.length - 1] = longer;
    else lines.push(piece);
  }
  return lines.map((line) => line.trimEnd());
}

/** Writes the title beside the matrix, as large as it fits in three lines. */
function drawTitle(ctx: CanvasRenderingContext2D, title: string, colour: string) {
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const width = RIGHT - TITLE.left;
  const pieces = piecesOf(title);
  // Indian and East Asian scripts fill the whole height of a line, so theirs are further apart.
  const line = /[\u0900-\u0D7F\u3040-\u9FFF\uAC00-\uD7AF]/.test(title) ? 1.24 : 1;
  let size = TITLE.size;
  let lines: string[];
  do {
    ctx.font = `700 ${size}px ${HEAD}`;
    lines = linesOf(ctx, pieces, width);
    const fits = lines.length <= 3 && lines.length * size * line <= HEADLINE.height + 10;
    if (fits && lines.every((line) => ctx.measureText(line).width <= width)) break;
    size -= 2;
  } while (size > 30);
  const step = size * line;
  const first = HEADLINE.top + HEADLINE.height / 2 - ((lines.length - 1) / 2) * step;
  lines.forEach((line, i) => ctx.fillText(line, TITLE.left, first + i * step));
}

/** The logo on the left, and a globe with the site name on the right. */
function drawBar(ctx: CanvasRenderingContext2D, theme: Theme, logo: HTMLImageElement) {
  const { orange, second } = theme.tones;
  const middle = (BAR.top + BAR.bottom) / 2;
  const height = 96;
  ctx.drawImage(logo, LEFT, middle - height / 2, (height * logo.width) / logo.height, height);

  const site = new URL(SITE_URL).hostname;
  ctx.font = `600 38px ${HEAD}`;
  ctx.fillStyle = second;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(site, RIGHT, middle);

  const r = 20;
  ctx.save();
  ctx.translate(RIGHT - ctx.measureText(site).width - r - 18, middle);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 2 * Math.PI);
  ctx.moveTo(r * 0.42, 0);
  ctx.ellipse(0, 0, r * 0.42, r, 0, 0, 2 * Math.PI);
  for (const [y, half] of [[-r / 2, 0.87], [0, 1], [r / 2, 0.87]]) {
    ctx.moveTo(-r * half, y);
    ctx.lineTo(r * half, y);
  }
  ctx.strokeStyle = orange;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

/** Draws one frame of the video at a moment in the loop, from 0 to 1. */
export function drawFrame(ctx: CanvasRenderingContext2D, state: State, view: View, themeName: ThemeName, time: number, logo: HTMLImageElement) {
  const theme = themes[themeName];
  ctx.fillStyle = theme.strip;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = theme.bar;
  ctx.fillRect(0, BAR.top, WIDTH, STAGE.top - BAR.top);

  drawBar(ctx, theme, logo);
  drawMatrix(ctx, state, view, theme);
  drawTitle(ctx, t.matrixTitle, theme.tones.second);

  const target = state.targets[view];
  ctx.save();
  ctx.translate(0, STAGE.top);
  drawScene(ctx, { ...SPACE, width: WIDTH, height: STAGE.bottom - STAGE.top }, theme, {
    target, matrix: between(target, progress(time)), pack: state.pack, view, cheer: cheerAt(time),
  });
  ctx.restore();

  ctx.fillStyle = theme.rule ?? theme.rest;
  for (const y of theme.rule ? [BAR.top, STAGE.top, STAGE.bottom] : [STAGE.top]) ctx.fillRect(0, y - 1.5, WIDTH, 3);
}
