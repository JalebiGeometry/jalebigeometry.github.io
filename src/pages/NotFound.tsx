import { Link } from 'react-router';
import { usePageTitle } from '../lib/usePageTitle';

export function NotFound() {
  usePageTitle('Page Not Found | Jalebi Geometry');
  return (
    <section className="message">
      <h1>Page Not Found</h1>
      <Link className="button" to="/catalog">Open the Catalog</Link>
    </section>
  );
}
