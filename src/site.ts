// Plain facts about the site. The build also reads this file, so keep it free
// of React and browser code.

export const SITE_URL = 'https://jalebigeometry.in';

/** Where "Share Your Thoughts" sends mail. */
export const FEEDBACK_EMAIL = 'hello@jalebigeometry.in';

export const INSTAGRAM_URL = 'https://www.instagram.com/jalebigeometry';

/** Every item has two tabs: "feel" plays with characters, "numbers" with values. */
export type View = 'feel' | 'numbers';

export interface CatalogItem {
  /** URL segment under /catalog, and the folder name under src/experiences. */
  slug: string;
  /** Shown as 001, 002 and so on. Never reuse or renumber one. */
  serial: number;
  title: string;
  /** One line in the catalog. */
  summary: string;
  /** What each tab invites people to do. */
  invite: Record<View, string>;
  /** Extra words people might search for. */
  keywords: string[];
}

export const serialLabel = (item: CatalogItem) => String(item.serial).padStart(3, '0');

export const catalog: CatalogItem[] = [
  {
    slug: 'matrix',
    serial: 1,
    title: 'Matrix as Space Transformer',
    summary: 'Move a cat and a hen, and all of space moves with them.',
    invite: {
      feel: 'Choose where the cat and the hen go. All of space goes with them.',
      numbers: 'Choose where the X and Y unit vectors land. All of space goes with them.',
    },
    keywords: ['matrices', 'linear algebra', 'transformation', 'rotation', 'scaling', 'shear', 'reflection',
      'unit vectors', 'basis', 'grid', 'animals', 'shapes'],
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
  description: 'Making geometry as welcoming as a jalebi. Move it, feel it, then use it to solve real problems.',
};

export const catalogPage: PageMeta = {
  path: '/catalog',
  title: 'Catalog | Jalebi Geometry',
  description: 'Mathematics you can move. Play with characters first, then with numbers.',
};

export const itemPage = (item: CatalogItem): PageMeta => ({
  path: `/catalog/${item.slug}`,
  title: `${item.title} | Jalebi Geometry`,
  description: item.summary,
});

export const pages: PageMeta[] = [home, catalogPage, ...catalog.map(itemPage)];
