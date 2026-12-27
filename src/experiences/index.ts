import { lazy, type ComponentType } from 'react';
import { MatrixThumb } from '../components/MatrixThumb';

interface Experience {
  /** The full experience, loaded only when someone opens it. */
  View: ComponentType;
  /** A square, still preview for the catalog. */
  Thumb: ComponentType;
}

/** One entry per catalog item in src/site.ts, keyed by slug. */
export const experiences: Record<string, Experience> = {
  matrix: { View: lazy(() => import('./matrix')), Thumb: MatrixThumb },
};
