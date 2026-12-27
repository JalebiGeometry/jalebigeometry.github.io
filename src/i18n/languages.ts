// The languages of the site. The build also reads this file, so keep it free of
// React and browser code. Each one has its texts in a JSON file beside this one.

export interface Language {
  /** Used in addresses (/ta/catalog), in <html lang> and as the file name of its texts. */
  code: string;
  /** As its own readers write it. */
  name: string;
  /** For link previews. */
  locale: string;
}

/** The first one is the default, and its addresses have no prefix. */
export const languages: Language[] = [
  { code: 'en', name: 'English', locale: 'en_IN' },
  { code: 'hi', name: 'हिन्दी', locale: 'hi_IN' },
  { code: 'bn', name: 'বাংলা', locale: 'bn_IN' },
  { code: 'mr', name: 'मराठी', locale: 'mr_IN' },
  { code: 'te', name: 'తెలుగు', locale: 'te_IN' },
  { code: 'ta', name: 'தமிழ்', locale: 'ta_IN' },
  { code: 'gu', name: 'ગુજરાતી', locale: 'gu_IN' },
  { code: 'kn', name: 'ಕನ್ನಡ', locale: 'kn_IN' },
  { code: 'ml', name: 'മലയാളം', locale: 'ml_IN' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', locale: 'pa_IN' },
  { code: 'fr', name: 'Français', locale: 'fr_FR' },
  { code: 'de', name: 'Deutsch', locale: 'de_DE' },
  { code: 'es', name: 'Español', locale: 'es_ES' },
  { code: 'it', name: 'Italiano', locale: 'it_IT' },
  { code: 'pt', name: 'Português', locale: 'pt_BR' },
  { code: 'ru', name: 'Русский', locale: 'ru_RU' },
  { code: 'ja', name: '日本語', locale: 'ja_JP' },
  { code: 'ko', name: '한국어', locale: 'ko_KR' },
  { code: 'zh', name: '简体中文', locale: 'zh_CN' },
];

export const baseOf = ({ code }: Language) => (code === languages[0].code ? '' : `/${code}`);

/** Splits an address into its language and the path within that language. */
export function splitPath(pathname: string): { language: Language; path: string } {
  const [, first] = pathname.split('/');
  const language = languages.slice(1).find(({ code }) => code === first);
  return language
    ? { language, path: pathname.slice(first.length + 1) || '/' }
    : { language: languages[0], path: pathname };
}
