// Plain facts about the site. The build also reads this file, so keep it free
// of React and browser code. Texts are in src/i18n, and this file names their keys.

import type { Strings } from './i18n/index.ts';

export const SITE_URL = 'https://jalebigeometry.in';

/** Where "Share Your Thoughts" sends mail. */
export const FEEDBACK_EMAIL = 'hello@jalebigeometry.in';

export const INSTAGRAM_URL = 'https://www.instagram.com/jalebigeometry';

export const REPOSITORY_URL = 'https://github.com/jalebigeometry/jalebigeometry.github.io';

/** Every item has two tabs: "feel" shows the idea with pictures, "numbers" with values. */
export type View = 'feel' | 'numbers';

/** What each tab adds to an item's address. */
export const viewSearch: Record<View, string> = { feel: '', numbers: '?mode=number' };

/** The tab that an address opens. Addresses shared before `mode` existed say `view=numbers`. */
export const viewIn = (params: URLSearchParams): View =>
  params.get('mode') === 'number' || (!params.has('mode') && params.get('view') === 'numbers') ? 'numbers' : 'feel';

type Key = keyof Strings;

export interface CatalogItem {
  /** URL segment under /catalog, and the folder name under src/experiences. */
  slug: string;
  /** Shown as 001, 002 and so on. Never reuse or renumber one. */
  serial: number;
  title: Key;
  /** One line in the catalog. */
  summary: Key;
  /** The idea in a few short sentences, which people can open. It is not about how to use the page. */
  about: Key;
  /** Extra words people might search for, in English. */
  keywords: string[];
}

export const serialLabel = (item: CatalogItem) => String(item.serial).padStart(3, '0');

export const catalog: CatalogItem[] = [
  {
    slug: 'matrix',
    serial: 1,
    title: 'matrixTitle',
    summary: 'matrixSummary',
    about: 'matrixAbout',
    keywords: ['matrix', 'matrices', 'space', 'linear algebra', 'transformation', 'rotation', 'scaling', 'shear', 'reflection',
      'unit vectors', 'basis', 'grid', 'animals', 'cat', 'hen', 'shapes'],
  },
];

export interface PageMeta {
  path: string;
  title(t: Strings): string;
  description(t: Strings): string;
  /** The preview picture, in public/og. */
  image: string;
}

const NAME = 'Jalebi Geometry';

export const homePage: PageMeta = {
  path: '/',
  title: () => NAME,
  description: (t) => `${t.heroTitle} | ${t.heroTagline}`,
  image: 'home',
};

export const catalogPage: PageMeta = {
  path: '/catalog',
  title: (t) => `${t.catalog} | ${NAME}`,
  description: (t) => t.catalogText,
  image: 'catalog',
};

export const aboutPage: PageMeta = {
  path: '/about',
  title: (t) => `${t.aboutPage} | ${NAME}`,
  description: (t) => t.aboutLead,
  image: 'home',
};

export const itemPage = (item: CatalogItem): PageMeta => ({
  path: `/catalog/${item.slug}`,
  title: (t) => `${t[item.title]} | ${NAME}`,
  description: (t) => t[item.summary],
  image: item.slug,
});

export const pages: PageMeta[] = [homePage, catalogPage, aboutPage, ...catalog.map(itemPage)];
