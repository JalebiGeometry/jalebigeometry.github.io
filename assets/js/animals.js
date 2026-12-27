// Flat animal faces in brand colours, each about 44 units wide around the origin.
// `skin` fills the face, `ink` draws its features.

const face = (skin, ink, shapes, features, eyes = [[-7, -2], [7, -2]]) => `
  <g fill="${skin}" stroke="${skin}" stroke-width="2" stroke-linejoin="round">${shapes}</g>
  <g fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${features}</g>
  <g fill="${ink}">${eyes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3"/>`).join('')}</g>`;

/** A symmetrical pair of eyes. */
const pair = (x, y) => [[-x, y], [x, y]];

const ORANGE = '#FF6B00';
const WHITE = '#FFFFFF';
const CHARCOAL = '#121417';
const SLATE = '#3A414A';

const catShape = '<path d="M-17-4L-18-21L-6-14H6L18-21L17-4Z"/><ellipse cy="3" rx="19" ry="16"/>';
const muzzle = 'M-2.5 5H2.5L0 7.5ZM-5 10Q-2 13 0 9.5Q2 13 5 10';
const henShape = '<circle cy="3" r="18"/>';
const beak = '<path d="M-5 4H5L0 10Z"/>';

export const animals = {
  cat: face(ORANGE, CHARCOAL, catShape, `<path d="${muzzle}M-12 7L-17 5M-12 10L-17 12M12 7L17 5M12 10L17 12"/>`),
  hen: `<path d="M-9-12Q-13-22-6-21Q-4-26 0-22Q4-26 6-21Q13-22 9-12Z" fill="${ORANGE}"/>`
    + face(WHITE, CHARCOAL, henShape, '')
    + `<path d="M-5 3H5L0 10Z" fill="${ORANGE}"/><path d="M0 11Q5 17 0 18Q-5 17 0 11Z" fill="${ORANGE}"/>`,
  kitten: `<g transform="scale(.8)">${face(CHARCOAL, ORANGE, catShape.replace(/\/>/g, ` stroke="${ORANGE}"/>`), `<path d="${muzzle}"/>`)}</g>`,
  chick: `<g transform="scale(.8)"><path d="M0-15Q-6-20-3-23M0-15Q2-22 6-21" fill="none" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round"/>`
    + face(CHARCOAL, WHITE, `<circle cy="3" r="17" stroke="${WHITE}"/>`, beak) + '</g>',

  tortoise: face(SLATE, WHITE, '<path d="M-14 9Q-14-13 4-13Q22-13 22 9Z"/><path d="M-9 9V16H-2V9M17 9V16H10V9"/><path d="M-12 9Q-25 10-25 0Q-25-7-18-7Q-12-7-12 0Z"/>',
    '<path d="M-14 9H22M-3 0L4-6L11 0L8 9H0ZM-3 0L-11-2M11 0L19-2M4-6V-12"/>', [[-19, -1]]),
  frog: face(SLATE, WHITE, '<circle cx="-10" cy="-11" r="7"/><circle cx="10" cy="-11" r="7"/><ellipse cy="3" rx="20" ry="14"/>',
    '<path d="M-12 6Q0 14 12 6"/>', pair(10, -11)),
  bear: face(SLATE, WHITE, '<circle cx="-13" cy="-12" r="7"/><circle cx="13" cy="-12" r="7"/><circle cy="2" r="18"/>',
    '<ellipse cy="8" rx="8" ry="6"/><path d="M-2 6H2"/>'),
  rabbit: face(SLATE, WHITE, '<ellipse cx="-7" cy="-14" rx="5" ry="11"/><ellipse cx="7" cy="-14" rx="5" ry="11"/><circle cy="5" r="15"/>',
    '<path d="M-7-19V-12M7-19V-12M-2 7H2M0 7V11M-4 12Q0 14 4 12"/>', pair(6, 2)),
  pig: face(SLATE, WHITE, '<path d="M-17-5L-17-18L-5-14M17-5L17-18L5-14"/><circle cy="2" r="18"/>',
    '<ellipse cy="7" rx="8" ry="5.5"/><path d="M-3 6V8M3 6V8"/>', pair(8, -4)),
  fox: face(SLATE, WHITE, '<path d="M-19-20L-6-11H6L19-20L18 1L0 19L-18 1Z"/>',
    '<path d="M-18 1L-5 6L0 17L5 6L18 1M-2 14H2"/>', pair(8, -3)),
  owl: face(SLATE, WHITE, '<path d="M-17-19L-7-14H7L17-19V4Q17 19 0 19Q-17 19-17 4Z"/>',
    '<circle cx="-7" cy="-3" r="6.5"/><circle cx="7" cy="-3" r="6.5"/><path d="M-2 5H2L0 9Z"/>', pair(7, -3)),
  mouse: face(SLATE, WHITE, '<circle cx="-14" cy="-10" r="9"/><circle cx="14" cy="-10" r="9"/><circle cy="4" r="15"/>',
    '<path d="M-1.5 9H1.5M-6 10L-14 8M-6 12L-13 14M6 10L14 8M6 12L13 14"/>', pair(6, 2)),
  dog: face(SLATE, WHITE, '<circle cy="1" r="17"/><path d="M-14-13Q-24-10-21 7Q-16 8-14 0ZM14-13Q24-10 21 7Q16 8 14 0Z"/>',
    '<path d="M-14-12Q-15-4-15 4M14-12Q15-4 15 4M-3 5H3L0 8ZM0 8V11M-5 11Q-2 14 0 11Q2 14 5 11"/>', pair(6, -3)),
  elephant: face(SLATE, WHITE, '<ellipse cx="-15" cy="-3" rx="8" ry="12"/><ellipse cx="15" cy="-3" rx="8" ry="12"/><circle cy="-3" r="14"/><path d="M-4 5V20H4V5Z"/>',
    '<path d="M-4 4V17Q0 21 4 17V4M-3 9H3M-3 13H3"/>', pair(7, -5)),
  penguin: face(SLATE, WHITE, '<circle cy="1" r="18"/>',
    '<path d="M0-8Q-6-14-11-7Q-15 8 0 15Q15 8 11-7Q6-14 0-8ZM-3 3H3L0 7Z"/>', pair(6, -2)),
};
