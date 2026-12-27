// The colours of space, on the site and in videos.

import type { ThemeName } from '../../lib/settings';

/** What a colour in a drawing is for. */
export type Tone =
  | 'orange' // the first unit vector, and whoever stands on it
  | 'second' // the second unit vector, and whoever stands on it
  | 'white' // white on any background
  | 'dark' // features on orange and white
  | 'hollow' // the inside of an outlined character
  | 'body' // everyone else
  | 'mark'; // features on everyone else

export type Theme = {
  tones: Record<Tone, string>;
  space: string;
  rest: string; // grid lines of space at rest
  line: string; // grid lines of space as it is now
  axis: string;
  bar: string; // behind the logo, the matrix and the title
  strip: string; // the empty strips at the top and the bottom of a video
  rule: string | null; // between those areas, where their colours are too close
  onSecond: string; // text on the colour of the second unit vector
  lockup: string; // the logo file for this background
};

export type { ThemeName };

const ORANGE = '#FF6B00';
const WHITE = '#FFFFFF';
const CHARCOAL = '#121417';
const INK = '#1A1D20';

export const themes: Record<ThemeName, Theme> = {
  dark: {
    tones: { orange: ORANGE, second: WHITE, white: WHITE, dark: CHARCOAL, hollow: CHARCOAL, body: '#4F5966', mark: WHITE },
    space: '#1E2227', rest: '#3A414A', line: '#5C6673', axis: '#AEB6C0',
    bar: '#1E2227', strip: CHARCOAL, rule: null,
    onSecond: CHARCOAL, lockup: 'lockup-horizontal',
  },
  light: {
    tones: { orange: ORANGE, second: INK, white: WHITE, dark: CHARCOAL, hollow: WHITE, body: '#B7BFC9', mark: '#3A414A' },
    space: '#F8F9FA', rest: '#DDE1E6', line: '#AAB2BC', axis: '#3A414A',
    bar: WHITE, strip: '#F8F9FA', rule: '#C9CFD6',
    onSecond: WHITE, lockup: 'lockup-horizontal-on-light',
  },
};
