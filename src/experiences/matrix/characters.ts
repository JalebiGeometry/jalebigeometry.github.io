// Flat characters in brand colours, each about 44 units wide around the origin
// with y pointing down. They are plain path data, so that the same drawing works
// on the canvas, in an exported video and as an SVG icon. A theme gives each part its colour.

import type { Tone } from './theme';

export type Part = { d: string; fill?: Tone; stroke?: Tone; width?: number };
export type Character = Part[];

const ellipse = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const pair = (x: number, y: number) => [[-x, y], [x, y]];

function face(skin: Tone, ink: Tone, shapes: string[], features: string, eyes = pair(7, -2), edge = skin): Character {
  return [
    ...shapes.map((d) => ({ d, fill: skin, stroke: edge, width: 2 })),
    { d: features, stroke: ink, width: 2.2 },
    { d: eyes.map(([x, y]) => ellipse(x, y, 2.3)).join(''), fill: ink },
  ];
}

const slateFace = (shapes: string[], features: string, eyes?: number[][]) => face('body', 'mark', shapes, features, eyes);

const catShape = ['M-17-4L-18-21L-6-14H6L18-21L17-4Z', ellipse(0, 3, 19, 16)];
const muzzle = 'M-2.5 5H2.5L0 7.5ZM-5 10Q-2 13 0 9.5Q2 13 5 10';

const cat = face('orange', 'dark', catShape, `${muzzle}M-12 7L-17 5M-12 10L-17 12M12 7L17 5M12 10L17 12`);
const kitten = face('hollow', 'orange', catShape, muzzle, undefined, 'orange');
const hen: Character = [
  { d: 'M-9-12Q-13-22-6-21Q-4-26 0-22Q4-26 6-21Q13-22 9-12Z', fill: 'orange' },
  ...face('white', 'dark', [ellipse(0, 3, 18)], '', undefined, 'second'),
  { d: 'M-5 3H5L0 10Z', fill: 'orange' },
  { d: 'M0 11Q5 17 0 18Q-5 17 0 11Z', fill: 'orange' },
];
const chick: Character = [
  { d: 'M0-15Q-6-20-3-23M0-15Q2-22 6-21', stroke: 'second', width: 2.5 },
  ...face('hollow', 'second', [ellipse(0, 3, 17)], 'M-5 4H5L0 10Z', undefined, 'second'),
];

const frog = slateFace([ellipse(-10, -11, 7), ellipse(10, -11, 7), ellipse(0, 3, 20, 14)], 'M-12 6Q0 14 12 6', pair(10, -11));
const bear = slateFace([ellipse(-13, -12, 7), ellipse(13, -12, 7), ellipse(0, 2, 18)], `${ellipse(0, 8, 8, 6)}M-2 6H2`);
const rabbit = slateFace([ellipse(-7, -14, 5, 11), ellipse(7, -14, 5, 11), ellipse(0, 5, 15)],
  'M-7-19V-12M7-19V-12M-2 7H2M0 7V11M-4 12Q0 14 4 12', pair(6, 2));
const pig = slateFace(['M-17-5L-17-18L-5-14ZM17-5L17-18L5-14Z', ellipse(0, 2, 18)], `${ellipse(0, 7, 8, 5.5)}M-3 6V8M3 6V8`, pair(8, -4));
const fox = slateFace(['M-19-20L-6-11H6L19-20L18 1L0 19L-18 1Z'], 'M-18 1L-5 6L0 17L5 6L18 1M-2 14H2', pair(8, -3));
const owl = slateFace(['M-17-19L-7-14H7L17-19V4Q17 19 0 19Q-17 19-17 4Z'],
  `${ellipse(-7, -3, 6.5)}${ellipse(7, -3, 6.5)}M-2 5H2L0 9Z`, pair(7, -3));
const mouse = slateFace([ellipse(-14, -10, 9), ellipse(14, -10, 9), ellipse(0, 4, 15)],
  'M-1.5 9H1.5M-6 10L-14 8M-6 12L-13 14M6 10L14 8M6 12L13 14', pair(6, 2));
const dog = slateFace([ellipse(0, 1, 17), 'M-14-13Q-24-10-21 7Q-16 8-14 0Z', 'M14-13Q24-10 21 7Q16 8 14 0Z'],
  'M-14-12Q-15-4-15 4M14-12Q15-4 15 4M-3 5H3L0 8ZM0 8V11M-5 11Q-2 14 0 11Q2 14 5 11', pair(6, -3));
const elephant = slateFace([ellipse(-15, -3, 8, 12), ellipse(15, -3, 8, 12), ellipse(0, -3, 14), 'M-4 5V20H4V5Z'],
  'M-4 4V17Q0 21 4 17V4M-3 9H3M-3 13H3', pair(7, -5));
const penguin = slateFace([ellipse(0, 1, 18)],
  'M0-8Q-6-14-11-7Q-15 8 0 15Q15 8 11-7Q6-14 0-8ZM-3 3H3L0 7Z', pair(6, -2));

const koala = slateFace([ellipse(-15, -8, 9), ellipse(15, -8, 9), ellipse(0, 2, 17)],
  `${ellipse(0, 5, 4, 6)}M-15-11A4 4 0 0 0-18-6M15-11A4 4 0 0 1 18-6M-4 14Q0 16 4 14`, pair(8, -2));
const panda = slateFace([ellipse(-13, -13, 6.5), ellipse(13, -13, 6.5), ellipse(0, 2, 18)],
  'M-12-6Q-4-8-4-1Q-7 6-12 4Q-15-1-12-6ZM12-6Q4-8 4-1Q7 6 12 4Q15-1 12-6ZM-2 8H2L0 10ZM-4 13Q0 15 4 13', pair(8, -1));
const lion = slateFace(['M0-22L8-17L17-15L18-6L23 2L18 10L15 18L6 19L0 23L-6 19L-15 18L-18 10L-23 2L-18-6L-17-15L-8-17Z'],
  `${ellipse(0, 1, 13)}M-2.5 4H2.5L0 7ZM0 7V9M-4 10Q0 12 4 10`, pair(5.5, -2));
const cow = slateFace(['M-15-9L-20-20L-8-15ZM15-9L20-20L8-15Z', ellipse(-19, -4, 6, 4), ellipse(19, -4, 6, 4), 'M-14-14H14L12 8Q12 19 0 19Q-12 19-12 8Z'],
  `${ellipse(0, 11, 9, 6)}M-3.5 10V12M3.5 10V12`, pair(7, -4));
const horse = slateFace(['M-9-12L-11-23L-3-16ZM9-12L11-23L3-16Z', 'M-11-14H11L10 4L8 17Q0 23-8 17L-10 4Z'],
  'M-4-16Q0-6 0 2M4-16Q3-8 0-4M-3.5 14V16M3.5 14V16M-9 8H9', pair(7, -4));
const sheep = slateFace([ellipse(-10, -10, 8), ellipse(0, -14, 8), ellipse(10, -10, 8), ellipse(-14, 0, 8), ellipse(14, 0, 8), ellipse(0, 5, 14, 15)],
  'M-9-6Q-6-2-3-6Q0-2 3-6Q6-2 9-6M-9-6Q-10 16 0 16Q10 16 9-6M-2 9H2L0 11Z', pair(4, 3));
const fish = slateFace(['M10 0L22-12V12Z', ellipse(-3, 0, 19, 13), 'M-6-11Q2-20 8-10Z'],
  'M-8-8Q-3 0-8 8M1-3Q4 0 1 3M7-3Q10 0 7 3M16-3V3', [[-14, -2]]);
const octopus = slateFace([ellipse(0, -5, 16, 15), 'M-15-4H15L21 14Q17 21 13 13Q10 22 5 14Q0 22-5 14Q-10 22-13 13Q-17 21-21 14Z'],
  'M-4 3Q0 7 4 3M-8 10V13M0 10V13M8 10V13', pair(7, -5));
const monkey = slateFace([ellipse(-18, 0, 7), ellipse(18, 0, 7), ellipse(0, 0, 17)],
  'M0-7Q-5-13-10-7Q-12-1-8 2Q-12 13 0 13Q12 13 8 2Q12-1 10-7Q5-13 0-7ZM-5 7Q0 11 5 7M-1.5 3H1.5', pair(5, -4));
const tiger = slateFace([ellipse(-13, -13, 6.5), ellipse(13, -13, 6.5), ellipse(0, 2, 18)],
  'M0-15V-9M-5-14V-10M5-14V-10M-17 0H-12M-16 6H-12M17 0H12M16 6H12M-2.5 5H2.5L0 8ZM0 8V10M-5 11Q-2 14 0 11Q2 14 5 11', pair(7, -3));

/** A regular polygon, or a star when `inner` is given, with one corner at the top. */
function polygon(sides: number, r: number, inner?: number) {
  const corners = inner ? sides * 2 : sides;
  const points = Array.from({ length: corners }, (_, i) => {
    const angle = (i * 2 * Math.PI) / corners;
    const radius = inner && i % 2 ? inner : r;
    return `${(radius * Math.sin(angle)).toFixed(2)} ${(-radius * Math.cos(angle)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
}

const solid = (d: string, fill: Tone): Character => [{ d, fill, stroke: fill, width: 2 }];
const outline = (d: string, stroke: Tone): Character => [{ d, fill: 'hollow', stroke, width: 3 }];
/** A shape with a smaller outline of itself inside. */
const nested = (outer: string, inner: string): Character => [
  { d: outer, fill: 'body', stroke: 'body', width: 2 },
  { d: inner, stroke: 'mark', width: 2.2 },
];

const SQUARE = 'M-17-17H17V17H-17Z';
const TRIANGLE = 'M0-20L20 15H-20Z';
const hexagon = nested(polygon(6, 20), polygon(6, 11));
const star = nested(polygon(5, 22, 11), polygon(5, 11, 5.5));
const diamond = nested(polygon(4, 21), polygon(4, 11));
const pentagon = nested(polygon(5, 20), polygon(5, 11));
const circle = nested(ellipse(0, 0, 18), ellipse(0, 0, 10));
const cross = nested('M-7-19H7V-7H19V7H7V19H-7V7H-19V-7H-7Z', 'M0-12V12M-12 0H12');
const drop = nested('M0-21Q17-2 17 5A17 16 0 0 1-17 5Q-17-2 0-21Z', 'M0-9Q9 1 9 6A9 8 0 0 1-9 6Q-9 1 0-9Z');
const arrow = nested('M0-21L19 0H8V19H-8V0H-19Z', 'M0-11V11M-7-4L0-11L7-4');
const heart = nested('M0 19Q-21 4-19-8Q-15-19-5-16Q-1-14 0-10Q1-14 5-16Q15-19 19-8Q21 4 0 19Z', 'M0 10Q-11 1-10-6Q-6-11-1-5L0-3L1-5Q6-11 10-6Q11 1 0 10Z');
const moon = nested('M5-20A20 20 0 1 0 17 13A17 17 0 0 1 5-20Z', 'M-4-11A12 12 0 0 0 3 12');
const octagon = nested('M-8-19H8L19-8V8L8 19H-8L-19 8V-8Z', 'M-4.5-10.5H4.5L10.5-4.5V4.5L4.5 10.5H-4.5L-10.5 4.5V-4.5Z');
const trapezoid = nested('M-10-15H10L21 15H-21Z', 'M-6-7H6L11 7H-11Z');
const slant = nested('M-9-14H22L9 14H-22Z', 'M-4-6H10L4 6H-10Z');
const dome = nested('M-20 11A20 21 0 0 1 20 11Z', 'M-11 5A11 11 0 0 1 11 5Z');
const bolt = nested('M4-21L-15 4H-3L-6 21L15-5H3Z', 'M1-8L-5 0H2L0 8');
const kite = nested('M0-22L15-6L0 21L-15-6Z', 'M0-12L8-3.5L0 11L-8-3.5Z');
const sparkle = nested(polygon(4, 23, 9), polygon(4, 11, 4.5));
const hourglass = nested('M-16-19H16L4 0L16 19H-16L-4 0Z', 'M-7-13H7L0-3ZM-7 13H7L0 3Z');
const sun = nested(polygon(8, 22, 15), ellipse(0, 0, 8));
const eye = nested('M-22 0Q0-24 22 0Q0 24-22 0Z', ellipse(0, 0, 6));

/** The logo, as simple as in the browser tab. Its path is that of public/logo/favicon.svg at 0.27 of the size. */
export const LOGO: Character = [{
  d: 'M0.0 -22.1L19.2 -11.1L19.2 11.1L0.0 22.1L-19.2 11.1L-19.2 -11.1ZM0.0 -22.1L0.0 -12.4M0.0 -12.4C2.2 -12.2 4.2 -11.3 5.8 -10.1C7.5 -8.9 8.7 -7.2 9.5 -5.5C10.2 -3.7 10.4 -1.8 10.2 0.0C9.9 1.8 9.2 3.4 8.2 4.7C7.1 6.0 5.8 7.0 4.4 7.5C2.9 8.1 1.4 8.2 0.0 8.0C-1.4 7.7 -2.6 7.1 -3.6 6.3C-4.6 5.4 -5.3 4.3 -5.6 3.2C-6.0 2.1 -6.0 1.0 -5.7 0.0C-5.5 -1.0 -5.0 -1.9 -4.3 -2.5C-3.7 -3.1 -2.9 -3.5 -2.1 -3.7C-1.4 -3.8 -0.6 -3.8 0.0 -3.5C0.6 -3.3 1.1 -2.9 1.4 -2.4C1.7 -1.9 1.8 -1.4 1.8 -1.0C1.7 -0.6 1.5 -0.2 1.3 0.0',
  fill: 'hollow', stroke: 'orange', width: 3.6,
}];

/** Someone, or something, that lives at one point of space. */
export type Resident = { name: string; art: Character; size?: number };

export type Pack = {
  id: 'animals' | 'shapes'; // also the key of its name in src/i18n
  /** What the address says for it. */
  mode: 'animal' | 'shape';
  /**
   * Five rows from the top. The two unit vectors stand to the right of and above
   * the centre, where the logo is and which never moves. Everyone is different, so that a visitor can
   * name a place in space by who lives there.
   */
  grid: Resident[][];
  /** Faces keep their shape, so that everyone stays recognisable. Shapes stretch and turn with space. */
  rigid: boolean;
};

const named = (names: Record<string, Character>) =>
  Object.entries(names).map(([name, art]): Resident => ({ name, art }));
const small = (name: string, art: Character): Resident => ({ name, art, size: 0.8 });

export const packs: Pack[] = [
  {
    id: 'animals',
    mode: 'animal',
    grid: [
      [...named({ Frog: frog, Mouse: mouse }), small('Kitten', kitten), ...named({ Koala: koala, Fox: fox })],
      named({ Pig: pig, Owl: owl, Hen: hen, Dog: dog, Panda: panda }),
      [small('Chick', chick), ...named({ Lion: lion, Logo: LOGO, Cat: cat, Elephant: elephant })],
      named({ Penguin: penguin, Cow: cow, Bear: bear, Rabbit: rabbit, Horse: horse }),
      named({ Sheep: sheep, Fish: fish, Octopus: octopus, Monkey: monkey, Tiger: tiger }),
    ],
    rigid: true,
  },
  {
    id: 'shapes',
    mode: 'shape',
    grid: [
      [...named({ Star: star, Circle: circle }), small('Small square', outline(SQUARE, 'orange')), ...named({ Heart: heart, Diamond: diamond })],
      named({ Hexagon: hexagon, Arrow: arrow, Triangle: solid(TRIANGLE, 'second'), Cross: cross, Moon: moon }),
      [small('Small triangle', outline(TRIANGLE, 'second')), ...named({ Drop: drop, Logo: LOGO, Square: solid(SQUARE, 'orange'), Bolt: bolt })],
      named({ Pentagon: pentagon, Octagon: octagon, Kite: kite, Trapezoid: trapezoid, Sun: sun }),
      named({ Dome: dome, Hourglass: hourglass, Sparkle: sparkle, Slant: slant, Eye: eye }),
    ],
    rigid: false,
  },
];

/** Who lives at a whole-number point, up to two steps from the centre. */
export const residentAt = (pack: Pack, { x, y }: { x: number; y: number }) => pack.grid[2 - y][x + 2];
