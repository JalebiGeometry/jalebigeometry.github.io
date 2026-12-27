import { useId } from 'react';
import { t } from '../i18n';
import { updateSettings, useSettings } from '../lib/settings';

interface Props<T> {
  label: string;
  options: readonly T[];
  value: T;
  onChange(value: T): void;
}

export function ThemeChoice<T extends 'dark' | 'light' | 'device'>({ label, options, value, onChange }: Props<T>) {
  const id = useId();
  return (
    <div className="field" role="group" aria-labelledby={id}>
      <span id={id}>{label}</span>
      <div className="choices">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)}>
            <span className={`swatch ${option}`} />{t[option]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One checkbox for all the settings, wherever it appears. */
export function Remember() {
  const { remember } = useSettings();
  return (
    <label className="remember">
      <input type="checkbox" checked={remember} onChange={(e) => updateSettings({ remember: e.target.checked })} />
      {t.remember}
    </label>
  );
}
