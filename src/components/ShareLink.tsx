import type { ReactNode } from 'react';
import { FEEDBACK_EMAIL } from '../site';

interface Props {
  className?: string;
  subject?: string;
  children: ReactNode;
}

export function ShareLink({ className, subject = 'My thoughts on Jalebi Geometry', children }: Props) {
  return <a className={className} href={`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}`}>{children}</a>;
}
