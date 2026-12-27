import { Link, useSearchParams } from 'react-router';
import { ShareLink } from '../components/ShareLink';
import { experiences } from '../experiences';
import { usePageTitle } from '../lib/usePageTitle';
import { catalog, catalogPage, serialLabel, type CatalogItem } from '../site';

/** Every word typed must appear somewhere in the item. Numbers match with or without zeros. */
function matches(item: CatalogItem, query: string) {
  const text = [item.title, item.summary, ...item.keywords].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => {
    const number = word.replace(/^#/, '');
    return text.includes(word) || (/^\d+$/.test(number) && Number(number) === item.serial);
  });
}

export function Catalog() {
  usePageTitle(catalogPage.title);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const found = catalog.filter((item) => matches(item, query));

  return (
    <section className="catalog">
      <h1>Pick Something and Move It</h1>
      <search>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3A7.5 7.5 0 1 1 10.5 18A7.5 7.5 0 1 1 10.5 3M16 16L21 21" /></svg>
        <input
          type="search"
          aria-label="Search the catalog"
          placeholder="Idea, animal or number"
          value={query}
          onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true, preventScrollReset: true })}
        />
      </search>
      <p className="found" role="status">
        {query.trim() && found.length > 0 && `${found.length} found`}
      </p>

      {found.length > 0 ? (
        <ul>
          {found.map((item) => {
            const { Thumb } = experiences[item.slug];
            const path = `/catalog/${item.slug}`;
            return (
              <li key={item.slug}>
                <Link className="thumb" to={path} tabIndex={-1} aria-hidden="true"><Thumb /></Link>
                <div>
                  <span className="serial" aria-label={`Number ${item.serial}`}>{serialLabel(item)}</span>
                  <h2><Link to={path}>{item.title}</Link></h2>
                  <p>{item.summary}</p>
                  <div className="ways">
                    <Link className="button" to={path}>Play</Link>
                    <Link className="button quiet" to={`${path}?view=numbers`}>Numbers</Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <h2>That One Isn’t Here Yet</h2>
          <p>Tell us what you were looking for, and it might become the next piece.</p>
          <ShareLink className="button" subject={`An idea for the catalog: ${query.trim()}`}>Suggest It</ShareLink>
        </div>
      )}
    </section>
  );
}
