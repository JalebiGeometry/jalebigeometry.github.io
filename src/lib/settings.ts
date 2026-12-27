import { useSyncExternalStore } from 'react';

export type ThemeName = 'dark' | 'light';

/** The instruments in src/experiences/matrix/music.ts. Each is also the key of its name in src/i18n. */
export const instruments = ['thampura', 'veena', 'flute', 'mridangam'] as const;
export type Instrument = (typeof instruments)[number];
export type Volumes = Readonly<Record<Instrument, number>>;

export interface Settings {
  /** A language someone picked, or null to follow the address. */
  language: string | null;
  theme: ThemeName | 'device';
  /** The colours of exported videos. */
  exportTheme: ThemeName;
  /** The instruments that play in exported videos. With none, videos are silent. */
  music: readonly Instrument[];
  /** How loud all of the music is, from 0 to 100. */
  volume: number;
  /** How loud each instrument is within that, from 0 to 100, also while it is switched off. */
  volumes: Volumes;
  /** Show a volume for each instrument, beside the one for all of them. */
  eachVolume: boolean;
  /** Keep these settings after the visit, and export without asking. */
  remember: boolean;
}

/** index.html reads this too, to pick the colours before the first paint. */
const KEY = 'jalebi-settings';

function stored(): Partial<Settings> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    return {}; // storage is blocked, or holds something else
  }
}

function initial(): Settings {
  const { language, theme, exportTheme, music, volume, volumes, eachVolume, remember } = stored();
  const percent = (value: unknown, otherwise: number) => (typeof value === 'number' && value >= 0 && value <= 100 ? value : otherwise);
  const volumeOf = (name: Instrument) => percent(volumes?.[name], 100);
  return {
    language: typeof language === 'string' ? language : null,
    theme: theme === 'light' || theme === 'device' ? theme : 'dark',
    exportTheme: exportTheme === 'light' ? 'light' : 'dark',
    music: Array.isArray(music) ? instruments.filter((name) => music.includes(name)) : ['thampura', 'veena'],
    volume: percent(volume, 70), // leaves room to make it louder
    volumes: { thampura: volumeOf('thampura'), veena: volumeOf('veena'), flute: volumeOf('flute'), mridangam: volumeOf('mridangam') },
    eachVolume: eachVolume === true,
    remember: remember === true,
  };
}

let settings = initial();
const listeners = new Set<() => void>();
const deviceIsLight = matchMedia('(prefers-color-scheme: light)');

export const getSettings = () => settings;

export function getTheme(): ThemeName {
  if (settings.theme !== 'device') return settings.theme;
  return deviceIsLight.matches ? 'light' : 'dark';
}

function changed() {
  document.documentElement.dataset.theme = getTheme();
  listeners.forEach((listener) => listener());
}
deviceIsLight.addEventListener('change', changed);

export function updateSettings(patch: Partial<Settings>) {
  settings = { ...settings, ...patch };
  try {
    const [keep, drop] = settings.remember ? [localStorage, sessionStorage] : [sessionStorage, localStorage];
    keep.setItem(KEY, JSON.stringify(settings));
    drop.removeItem(KEY);
  } catch {
    // Storage is blocked, so the settings last until the page is closed.
  }
  changed();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useSettings = () => useSyncExternalStore(subscribe, getSettings);
/** The colours on show, once "device" is resolved. */
export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
