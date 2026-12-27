// Flat characters in brand colours, each about 44 units wide around the origin
// with y pointing down. They are plain path data, so that the same drawing works
// on the canvas, in an exported video and as an SVG icon.

export type Part = { d: string; fill?: string; stroke?: string; width?: number };
export type Character = Part[];

export const ORANGE = '#FF6B00';
export const WHITE = '#FFFFFF';
export const CHARCOAL = '#121417';
export const IRON = '#1E2227';
export const SLATE = '#3A414A';

const ellipse = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const pair = (x: number, y: number) => [[-x, y], [x, y]];

function face(skin: string, ink: string, shapes: string[], features: string, eyes = pair(7, -2), edge = skin): Character {
  return [
    ...shapes.map((d) => ({ d, fill: skin, stroke: edge, width: 2 })),
    { d: features, stroke: ink, width: 2.2 },
    { d: eyes.map(([x, y]) => ellipse(x, y, 2.3)).join(''), fill: ink },
  ];
}

const slateFace = (shapes: string[], features: string, eyes?: number[][]) => face(SLATE, WHITE, shapes, features, eyes);

const catShape = ['M-17-4L-18-21L-6-14H6L18-21L17-4Z', ellipse(0, 3, 19, 16)];
const muzzle = 'M-2.5 5H2.5L0 7.5ZM-5 10Q-2 13 0 9.5Q2 13 5 10';

const cat = face(ORANGE, CHARCOAL, catShape, `${muzzle}M-12 7L-17 5M-12 10L-17 12M12 7L17 5M12 10L17 12`);
const kitten = face(CHARCOAL, ORANGE, catShape, muzzle, undefined, ORANGE);
const hen: Character = [
  { d: 'M-9-12Q-13-22-6-21Q-4-26 0-22Q4-26 6-21Q13-22 9-12Z', fill: ORANGE },
  ...face(WHITE, CHARCOAL, [ellipse(0, 3, 18)], ''),
  { d: 'M-5 3H5L0 10Z', fill: ORANGE },
  { d: 'M0 11Q5 17 0 18Q-5 17 0 11Z', fill: ORANGE },
];
const chick: Character = [
  { d: 'M0-15Q-6-20-3-23M0-15Q2-22 6-21', stroke: WHITE, width: 2.5 },
  ...face(CHARCOAL, WHITE, [ellipse(0, 3, 17)], 'M-5 4H5L0 10Z', undefined, WHITE),
];

const tortoise = slateFace(
  ['M-14 9Q-14-13 4-13Q22-13 22 9Z', 'M-9 9V16H-2V9M17 9V16H10V9', 'M-12 9Q-25 10-25 0Q-25-7-18-7Q-12-7-12 0Z'],
  'M-14 9H22M-3 0L4-6L11 0L8 9H0ZM-3 0L-11-2M11 0L19-2M4-6V-12', [[-19, -1]]);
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

const solid = (d: string, fill: string): Character => [{ d, fill, stroke: fill, width: 2 }];
const outline = (d: string, stroke: string): Character => [{ d, fill: CHARCOAL, stroke, width: 3 }];
/** A slate shape with a smaller white copy of itself inside. */
const nested = (outer: string, inner: string): Character => [
  { d: outer, fill: SLATE, stroke: SLATE, width: 2 },
  { d: inner, stroke: WHITE, width: 2.2 },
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
const coil = nested(polygon(6, 21), 'M0-13L11-6.5V6.5L0 13L-11 6.5V-3L0-7L6-3V3L0 6');

export type Pack = {
  id: 'animals' | 'shapes';
  label: string;
  /** Names for the two unit vectors and the places they go. */
  names: { x: string; y: string; xHome: string; yHome: string };
  x: Character;
  y: Character;
  xHome: Character;
  yHome: Character;
  /** Lives at the origin, which never moves. */
  centre: Character;
  /** Rows from the top; null where the centre and the unit vectors stand. */
  residents: (Character | null)[][];
  /** Faces stay the right way up. Shapes turn with space. */
  upright: boolean;
};

export const packs: Pack[] = [
  {
    id: 'animals',
    label: 'Animals',
    names: { x: 'Cat', y: 'Hen', xHome: 'Kitten', yHome: 'Chick' },
    x: cat, y: hen, xHome: kitten, yHome: chick, centre: tortoise,
    residents: [
      [frog, mouse, rabbit, bear, fox],
      [pig, owl, null, dog, rabbit],
      [bear, penguin, null, null, elephant],
      [dog, rabbit, bear, frog, owl],
      [elephant, fox, pig, penguin, mouse],
    ],
    upright: true,
  },
  {
    id: 'shapes',
    label: 'Shapes',
    names: { x: 'Square', y: 'Triangle', xHome: 'Small square', yHome: 'Small triangle' },
    x: solid(SQUARE, ORANGE), y: solid(TRIANGLE, WHITE),
    xHome: outline(SQUARE, ORANGE), yHome: outline(TRIANGLE, WHITE),
    centre: coil,
    residents: [
      [star, circle, drop, pentagon, diamond],
      [hexagon, arrow, null, cross, star],
      [cross, diamond, null, null, drop],
      [circle, pentagon, star, hexagon, arrow],
      [arrow, drop, cross, diamond, circle],
    ],
    upright: false,
  },
];
