import { useEffect } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router';
import { t, withLanguage } from '../i18n';
import { useTheme } from '../lib/settings';
import { useSectionLinks } from '../lib/useSectionLinks';
import { INSTAGRAM_URL } from '../site';
import { Icon } from './Icon';
import { MailLink } from './MailLink';
import { Menu } from './Menu';
import { Settings } from './Settings';
import { ShareButton } from './ShareButton';

export function Layout() {
  const item = useMatch('/catalog/:slug'); // items use the whole window, so they have no footer
  const suffix = useTheme() === 'light' ? '-on-light' : '';

  // Every address names its language, so that a shared one opens in it for everyone.
  // Not through the router, for which this would be another visit to the same page.
  const { key } = useLocation();
  useEffect(() => {
    const { pathname, search, hash } = location;
    if (search !== withLanguage(search)) history.replaceState(history.state, '', pathname + withLanguage(search) + hash);
  }, [key]);
  useSectionLinks();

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
          <NavLink to="/about">{t.aboutPage}</NavLink>
        </nav>
        <div className="tools">
          <Settings />
          <MailLink className="tool mail" label={t.thoughts}><Icon name="mail" /></MailLink>
          <ShareButton />
          <a className="tool" href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><Icon name="instagram" /></a>
          <Menu />
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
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
