import { lazy, type ComponentType } from 'react';
import { MatrixThumb } from '../components/MatrixThumb';
import type { View } from '../site';

export interface ExperienceProps {
  view: View;
}

interface Experience {
  /** Everything below the shared title and tabs, loaded only when someone opens it. */
  Content: ComponentType<ExperienceProps>;
  /** A square, still preview for the catalog. */
  Thumb: ComponentType;
}

/** One entry per catalog item in src/site.ts, keyed by slug. */
export const experiences: Record<string, Experience> = {
  matrix: { Content: lazy(() => import('./matrix')), Thumb: MatrixThumb },
};
