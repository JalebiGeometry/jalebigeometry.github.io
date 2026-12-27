import { language, t } from '../i18n';
import { baseOf, languages, splitPath } from '../i18n/languages';
import { updateSettings, useSettings } from '../lib/settings';
import { Icon } from './Icon';
import { MusicChoice } from './MusicChoice';
import { Remember, ThemeChoice } from './ThemeChoice';

/** The settings button and the panel it opens. On narrow windows, the menu opens it instead. */
export function Settings() {
  const { theme, exportTheme } = useSettings();

  const speak = (code: string) => {
    const next = languages.find((entry) => entry.code === code)!;
    updateSettings({ language: code });
    const query = new URLSearchParams(location.search);
    query.set('lang', code);
    location.assign(`${baseOf(next)}${splitPath(location.pathname).path}?${decodeURIComponent(query.toString())}${location.hash}`);
  };

  return (
    <>
      <button type="button" className="tool wide" popoverTarget="settings" aria-label={t.settings} title={t.settings}><Icon name="settings" /></button>
      <div id="settings" className="panel" popover="auto" role="dialog" aria-label={t.settings}>
        <label className="field">
          <span>{t.language}</span>
          <select value={language.code} onChange={(e) => speak(e.target.value)}>
            {languages.map(({ code, name }) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
        <ThemeChoice label={t.theme} options={['dark', 'light', 'device']} value={theme} onChange={(next) => updateSettings({ theme: next })} />
        <ThemeChoice label={t.exportTheme} options={['dark', 'light']} value={exportTheme} onChange={(next) => updateSettings({ exportTheme: next })} />
        <MusicChoice />
        <Remember />
      </div>
    </>
  );
}
