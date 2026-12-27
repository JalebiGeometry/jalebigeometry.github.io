/**
 * The service worker stores the texts and fonts of a language as they load. On a
 * first visit it starts too late to see them, so ask for them once more.
 */
export async function keepForOffline() {
  if (!('serviceWorker' in navigator) || navigator.serviceWorker.controller) return;
  await new Promise((done) => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true }));
  await document.fonts.ready;
  for (const { name } of performance.getEntriesByType('resource')) {
    if (/\/assets\/(lang\/|.*\.woff2$)/.test(name)) fetch(name).catch(() => {});
  }
}
