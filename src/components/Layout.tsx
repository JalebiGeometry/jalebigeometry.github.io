import { useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useMatch } from 'react-router';
import { t } from '../i18n';
import { useTheme } from '../lib/settings';
import { INSTAGRAM_URL } from '../site';
import { Icon } from './Icon';
import { MailLink } from './MailLink';
import { Menu } from './Menu';
import { Settings } from './Settings';
import { ShareButton } from './ShareButton';

/** What a page gets from the layout: a place in the app bar for a button of its own. */
export type BarSlot = HTMLElement | null;

export function Layout() {
  const [slot, setSlot] = useState<BarSlot>(null);
  const item = useMatch('/catalog/:slug'); // items use the whole window, so they have no footer
  const suffix = useTheme() === 'light' ? '-on-light' : '';
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="top">
        <Link to="/" className="brand">
          <img src={`/logo/lockup-horizontal${suffix}.svg`} alt="Jalebi Geometry" width="129" height="48" />
        </Link>
        <nav aria-label="Jalebi Geometry">
          <NavLink to="/" end>{t.philosophy}</NavLink>
          <NavLink to="/catalog">{t.catalog}</NavLink>
        </nav>
        <div className="tools">
          <div className="slot" ref={setSlot} />
          <ShareButton />
          <MailLink className="tool mail" label={t.thoughts}><Icon name="mail" /></MailLink>
          <a className="tool wide" href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><Icon name="instagram" /></a>
          <Settings />
          <Menu />
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet context={slot} />
      </main>
      {!item && (
        <footer>
          <img src={`/logo/lockup-stacked${suffix}.svg`} alt="" width="168" height="230" />
        </footer>
      )}
      <ScrollRestoration />
    </>
  );
}
