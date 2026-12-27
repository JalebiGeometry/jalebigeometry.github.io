import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { serialLabel, type CatalogItem, type View } from '../site';

const tabs: { view: View; label: string; search: string }[] = [
  { view: 'feel', label: 'Play', search: '' },
  { view: 'numbers', label: 'Numbers', search: '?view=numbers' },
];

/** The frame every catalog item shares: its number, title, invitation and two tabs. */
export function ExperienceShell({ item, view, children }: { item: CatalogItem; view: View; children: ReactNode }) {
  return (
    <>
      <header className="shell">
        <span className="serial" aria-label={`Number ${item.serial}`}>{serialLabel(item)}</span>
        <div>
          <h1>{item.title}</h1>
          <p>{item.invite[view]}</p>
        </div>
        <nav className="tabs" aria-label="Ways to explore">
          {tabs.map((tab) => (
            <Link key={tab.view} to={{ search: tab.search }} replace preventScrollReset
              aria-current={tab.view === view ? 'page' : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </>
  );
}
