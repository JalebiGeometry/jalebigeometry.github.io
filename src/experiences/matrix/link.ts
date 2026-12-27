// The part of the address that holds the selection, such as ?mode=number&m=0,1,-1,0
// or ?mode=shape&m=0,2,-2,0. The numbers are the matrix, column by column.

import type { View } from '../../site';
import { packs, type Pack } from './characters';
import type { Matrix } from './math';
import { LIMIT, type State } from './store';

/** The nearest value that the site can show: whole numbers for characters, two decimals for numbers. */
export function nearest(value: number, view: View) {
  const places = view === 'numbers' ? 100 : 1;
  return Math.min(LIMIT, Math.max(-LIMIT, Math.round(value * places) / places)) || 0;
}

/** The matrix and the characters in an address, or null for each one that is missing or makes no sense. */
export function readLink(params: URLSearchParams, view: View): { matrix: Matrix | null; pack: Pack | null } {
  const pack = packs.find(({ mode }) => mode === params.get('mode')) ?? null;
  const entries = (params.get('m') ?? '').split(',');
  if (entries.length !== 4 || !entries.every((entry) => entry.trim() && Number.isFinite(Number(entry)))) return { matrix: null, pack };
  const [a, b, c, d] = entries.map((entry) => nearest(Number(entry), view));
  // With characters, nobody can join the one in the centre.
  if (view === 'feel' && ((!a && !b) || (!c && !d))) return { matrix: null, pack };
  return { matrix: { a, b, c, d }, pack };
}

export function searchFor({ targets, pack }: State, view: View) {
  const { a, b, c, d } = targets[view];
  return `?mode=${view === 'numbers' ? 'number' : pack.mode}&m=${[a, b, c, d].join(',')}`;
}
