import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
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
