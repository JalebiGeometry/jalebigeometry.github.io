// Links that open the site with the same matrix, such as
// /catalog/matrix?view=numbers&m=2,1,-1,1 or /catalog/matrix?m=0,2,-2,0&pack=shapes

import { SITE_URL, type View } from '../../site';
import { packs, type Pack } from './characters';
import type { Matrix } from './math';
import { LIMIT, NUMBER_STEP, type State } from './store';

/** The matrix and the characters in a link, or null for each one that is missing or not possible on the site. */
export function readLink(params: URLSearchParams, view: View): { matrix: Matrix | null; pack: Pack | null } {
  const pack = packs.find(({ id }) => id === params.get('pack')) ?? null;
  const entries = (params.get('m') ?? '').split(',');
  const values = entries.map(Number);
  const step = view === 'numbers' ? NUMBER_STEP : 1;
  const allowed = entries.length === 4
    && entries.every((entry) => entry.trim() !== '')
    && values.every((value) => Math.abs(value) <= LIMIT && Number.isInteger(value / step));
  if (!allowed) return { matrix: null, pack };
  const [a, b, c, d] = values;
  // With characters, nobody can join the one in the centre.
  if (view === 'feel' && ((!a && !b) || (!c && !d))) return { matrix: null, pack };
  return { matrix: { a, b, c, d }, pack };
}

export function linkTo(state: State, view: View) {
  const { a, b, c, d } = state.targets[view];
  const query = view === 'numbers' ? [`view=numbers`] : [];
  query.push(`m=${[a, b, c, d].join(',')}`);
  if (view === 'feel' && state.pack !== packs[0]) query.push(`pack=${state.pack.id}`);
  return `${SITE_URL}/catalog/matrix?${query.join('&')}`;
}
