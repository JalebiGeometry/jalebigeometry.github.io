import { Link, useSearchParams } from 'react-router';
import { MailLink } from '../components/MailLink';
import { experiences } from '../experiences';
import { language, t } from '../i18n';
import { usePageTitle } from '../lib/usePageTitle';
import { catalog, catalogPage, serialLabel, viewSearch, type CatalogItem } from '../site';

/** Every word typed must appear somewhere in the item. Numbers match with or without zeros. */
function matches(item: CatalogItem, query: string) {
  const text = [t[item.title], t[item.summary], ...item.keywords].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => {
    const number = word.replace(/^#/, '');
    return text.includes(word) || (/^\d+$/.test(number) && Number(number) === item.serial);
  });
}

export function Catalog() {
  usePageTitle(catalogPage.title(t));
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const found = catalog.filter((item) => matches(item, query));

  return (
    <section className="catalog">
      <h1>{t.catalogTitle}</h1>
      <search>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3A7.5 7.5 0 1 1 10.5 18A7.5 7.5 0 1 1 10.5 3M16 16L21 21" /></svg>
        <input
          type="search"
          aria-label={t.search}
          placeholder={t.searchHint}
          value={query}
          onChange={(e) => setParams({ ...(e.target.value && { q: e.target.value }), lang: language.code }, { replace: true, preventScrollReset: true })}
        />
      </search>
      <p className="found" role="status">
        {query.trim() && found.length > 0 && `${found.length} / ${catalog.length}`}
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
                  <span className="serial">{serialLabel(item)}</span>
                  <h2><Link to={path}>{t[item.title]}</Link></h2>
                  <p>{t[item.summary]}</p>
                  <div className="ways">
                    <Link className="button" to={path}>{t.withPictures}</Link>
                    <Link className="button quiet" to={`${path}${viewSearch.numbers}`}>{t.withNumbers}</Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <h2>{t.emptyTitle}</h2>
          <p>{t.emptyText}</p>
          <MailLink className="button" subject={`${t.suggest}: ${query.trim()}`}>{t.suggest}</MailLink>
        </div>
      )}
    </section>
  );
}
