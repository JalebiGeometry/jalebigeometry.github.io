import { t } from '../i18n';

/** Shown when a page fails to load or crashes, for example after losing the network. */
export function Problem() {
  return (
    <section className="message">
      <h1>{t.problem}</h1>
      <button className="button" type="button" onClick={() => location.reload()}>{t.tryAgain}</button>
    </section>
  );
}
