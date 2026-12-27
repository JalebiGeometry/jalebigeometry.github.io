import { Link } from 'react-router';
import { t } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';

export function NotFound() {
  usePageTitle(`${t.notFound} | Jalebi Geometry`);
  return (
    <section className="message">
      <h1>{t.notFound}</h1>
      <Link className="button" to="/catalog">{t.catalog}</Link>
    </section>
  );
}
