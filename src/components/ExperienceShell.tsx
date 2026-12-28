import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '../i18n';
import { serialLabel, viewSearch, type CatalogItem, type View } from '../site';
import { Icon } from './Icon';

const views: View[] = ['feel', 'numbers'];

/** The frame every catalog item shares: its number, title, a short text to open, and two tabs. */
export function ExperienceShell({ item, view, children }: { item: CatalogItem; view: View; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="item">
      <header className="shell">
        <span className="serial">{serialLabel(item)}</span>
        <div>
          <div className="item-title">
            <h1>{t[item.title]}</h1>
            <button type="button" aria-expanded={open} aria-controls="about" aria-label={t.about} title={t.about} onClick={() => setOpen(!open)}><Icon name="info" /></button>
          </div>
          <p id="about" hidden={!open}>{item.about[view].map((key) => t[key]).join(' ')}</p>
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
