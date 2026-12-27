import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { INSTAGRAM_URL } from '../site';
import { ShareLink } from './ShareLink';

export function Layout() {
  return (
    <>
      <a className="skip" href="#main">Skip to Content</a>
      <header className="top">
        <Link to="/" className="brand">
          <img src="/logo/lockup-horizontal.svg" alt="Jalebi Geometry" width="151" height="56" />
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>Philosophy</NavLink>
          <NavLink to="/catalog">Catalog</NavLink>
          <a className="instagram" href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label="Jalebi Geometry on Instagram" title="Instagram">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4.2" />
              <circle cx="17" cy="7" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer>
        <img src="/logo/lockup-stacked.svg" alt="" width="168" height="230" />
        <ShareLink>Share Your Thoughts</ShareLink>
      </footer>
      <ScrollRestoration />
    </>
  );
}
