import { useRef } from 'react';
import { Link } from 'react-router';
import { t } from '../i18n';
import { INSTAGRAM_URL } from '../site';
import { Icon } from './Icon';
import { MailLink } from './MailLink';

/** On narrow windows, holds the links that don't fit in the app bar. */
export function Menu() {
  const panel = useRef<HTMLDivElement>(null);
  const hide = () => panel.current!.hidePopover();
  return (
    <div className="narrow">
      <button type="button" className="tool" popoverTarget="menu" aria-label={t.menu} title={t.menu}><Icon name="menu" /></button>
      <div ref={panel} id="menu" className="panel" popover="auto">
        <nav aria-label={t.menu}>
          <Link to="/" onClick={hide}>{t.philosophy}</Link>
          <Link to="/catalog" onClick={hide}>{t.catalog}</Link>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a>
          <MailLink>{t.thoughts}</MailLink>
        </nav>
      </div>
    </div>
  );
}
