import type { ReactNode } from 'react';
import { FEEDBACK_EMAIL } from '../site';

const href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('My thoughts on Jalebi Geometry')}`;

export function ShareLink({ className, children }: { className?: string; children: ReactNode }) {
  return <a className={className} href={href}>{children}</a>;
}
