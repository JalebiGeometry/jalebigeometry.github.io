import { useRef } from 'react';
import { Link } from 'react-router';
import { language, t } from '../i18n';
import { baseOf, languages, splitPath } from '../i18n/languages';
import { updateSettings, useSettings } from '../lib/settings';
import { INSTAGRAM_URL } from '../site';
import { Icon } from './Icon';
import { Remember, ThemeChoice } from './ThemeChoice';

/** The settings button and the panel it opens. On a phone the panel also holds the links that don't fit in the bar. */
export function Settings() {
  const { theme, exportTheme } = useSettings();
  const panel = useRef<HTMLDivElement>(null);
  const hide = () => panel.current!.hidePopover();

  const speak = (code: string) => {
    const next = languages.find((entry) => entry.code === code)!;
    updateSettings({ language: code });
    location.assign(`${baseOf(next)}${splitPath(location.pathname).path}${location.search}`);
  };

  return (
    <>
      <button type="button" className="tool" popoverTarget="settings" aria-label={t.settings} title={t.settings}><Icon name="settings" /></button>
      <div ref={panel} id="settings" className="settings" popover="auto" role="dialog" aria-label={t.settings}>
        <nav className="more">
          <Link to="/" onClick={hide}>{t.philosophy}</Link>
          <Link to="/catalog" onClick={hide}>{t.catalog}</Link>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a>
        </nav>
        <label className="field">
          <span>{t.language}</span>
          <select value={language.code} onChange={(e) => speak(e.target.value)}>
            {languages.map(({ code, name }) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
        <ThemeChoice label={t.theme} options={['dark', 'light', 'device']} value={theme} onChange={(next) => updateSettings({ theme: next })} />
        <ThemeChoice label={t.exportTheme} options={['dark', 'light']} value={exportTheme} onChange={(next) => updateSettings({ exportTheme: next })} />
        <Remember />
      </div>
    </>
  );
}
