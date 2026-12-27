import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { t } from '../i18n';
import { FEEDBACK_EMAIL } from '../site';

interface Props {
  className?: string;
  subject?: string;
  /** Needed when the children are only an icon. */
  label?: string;
  children: ReactNode;
}

/** Starts an email to us that says which page it is about. */
export function MailLink({ className, subject = t.mailSubject, label, children }: Props) {
  useLocation(); // so that the address below follows every change
  // Email apps show this as plain text, in which %0D%0A is a new line and <br> is not.
  const body = `${t.mailGreeting}\r\n\r\n\r\n${location.href}\r\n`;
  const href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return <a className={className} href={href} aria-label={label} title={label}>{children}</a>;
}
