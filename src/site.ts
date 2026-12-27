// Plain facts about the site. The build also reads this file, so keep it free
// of React and browser code.

export const SITE_URL = 'https://jalebigeometry.in';

/** Where "Share Your Thoughts" sends mail. TODO: replace before publishing. */
export const FEEDBACK_EMAIL = 'hello@example.com';

export interface CatalogItem {
  /** URL segment under /catalog, and the folder name under src/experiences. */
  slug: string;
  title: string;
  summary: string;
}

export const catalog: CatalogItem[] = [
  {
    slug: 'matrix',
    title: 'Matrix as Space Transformer',
    summary: 'Move a cat and a hen, and all of space moves with them.',
  },
];

export interface PageMeta {
  path: string;
  title: string;
  description: string;
}

export const home: PageMeta = {
  path: '/',
  title: 'Jalebi Geometry',
  description: 'Making geometry as welcoming as a jalebi. Feel an idea first, then use it to solve real problems.',
};

export const catalogPage: PageMeta = {
  path: '/catalog',
  title: 'Catalog | Jalebi Geometry',
  description: 'Visual learning experiences that show what mathematics means, without numbers.',
};

export const itemPage = (item: CatalogItem): PageMeta => ({
  path: `/catalog/${item.slug}`,
  title: `${item.title} | Jalebi Geometry`,
  description: item.summary,
});

export const pages: PageMeta[] = [home, catalogPage, ...catalog.map(itemPage)];
