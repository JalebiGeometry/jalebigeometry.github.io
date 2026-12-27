import en from './en.json';
import { splitPath } from './languages';

export type Strings = typeof en;

/** The language of this page. It comes from the address, and changing it opens another address. */
export const { language } = splitPath(location.pathname);

/** Puts the language of this page in the query of an address. */
export function withLanguage(search: string) {
  const others = search.replace(/^\?/, '').split('&').filter((part) => part && !/^lang(=|$)/.test(part));
  return `?${[...others, `lang=${language.code}`].join('&')}`;
}

/** The texts of this page, in its language once `loadStrings` is done. Read it while rendering, not on import. */
export let t: Strings = en;

const files = import.meta.glob<Strings>(['./*.json', '!./en.json'], { import: 'default' });

export async function loadStrings() {
  const load = files[`./${language.code}.json`];
  if (!load) return;
  try {
    t = await load();
  } catch (error) {
    console.error(error); // without a connection, English is better than nothing
  }
}
