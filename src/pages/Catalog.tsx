import { Link } from 'react-router';
import { experiences } from '../experiences';
import { usePageTitle } from '../lib/usePageTitle';
import { catalog, catalogPage } from '../site';

export function Catalog() {
  usePageTitle(catalogPage.title);
  return (
    <section className="catalog">
      <h1>Catalog</h1>
      <ul>
        {catalog.map(({ slug, title, summary }) => {
          const { Thumb } = experiences[slug];
          return (
            <li key={slug}>
              <Link to={`/catalog/${slug}`}>
                <div className="thumb"><Thumb /></div>
                <div>
                  <h2>{title}</h2>
                  <p>{summary}</p>
                  <span className="button">Open</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
