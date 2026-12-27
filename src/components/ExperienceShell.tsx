import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '../i18n';
import { serialLabel, viewSearch, type CatalogItem, type View } from '../site';

const views: View[] = ['feel', 'numbers'];

/** The frame every catalog item shares: its number, title, invitation and two tabs. */
export function ExperienceShell({ item, view, children }: { item: CatalogItem; view: View; children: ReactNode }) {
  return (
    <div className="item">
      <header className="shell">
        <span className="serial">{serialLabel(item)}</span>
        <div>
          <h1>{t[item.title]}</h1>
          <p>{t[item.invite[view]]}</p>
        </div>
        <nav className="tabs" aria-label={t[item.title]}>
          {views.map((tab) => (
            <Link key={tab} to={{ search: viewSearch[tab] }} replace preventScrollReset aria-current={tab === view ? 'page' : undefined}>
              {tab === 'feel' ? t.play : t.numbers}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
