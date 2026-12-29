import { useRef } from 'react';
import { Link } from 'react-router';
import { t } from '../i18n';
import { Icon } from './Icon';
import { MailLink } from './MailLink';

/** On narrow windows, holds the links that don't fit in the app bar. */
export function Menu() {
  const panel = useRef<HTMLDivElement>(null);
  const hide = () => panel.current!.hidePopover();
  const openSettings = () => {
    hide();
    document.getElementById('settings')!.showPopover();
  };
  return (
    <div className="narrow">
      <button type="button" className="tool" popoverTarget="menu" aria-label={t.menu} title={t.menu}><Icon name="menu" /></button>
      <div ref={panel} id="menu" className="panel" popover="auto">
        <nav aria-label={t.menu}>
          <Link to="/" onClick={hide}>{t.philosophy}</Link>
          <Link to="/catalog" onClick={hide}>{t.catalog}</Link>
          <Link to="/about" onClick={hide}>{t.aboutPage}</Link>
          <MailLink>{t.thoughts}</MailLink>
          <button type="button" onClick={openSettings}><Icon name="settings" />{t.settings}</button>
        </nav>
      </div>
    </div>
  );
}
