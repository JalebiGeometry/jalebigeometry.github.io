import { useEffect } from 'react';

/** Keeps the # of the address on the section being read, for every section that has an id. */
export function useSectionLinks() {
  useEffect(() => {
    let timer = 0;
    const update = () => {
      const line = innerHeight * 0.4;
      let current = '';
      let nearest = -Infinity;
      for (const section of document.querySelectorAll('#main [data-section]')) {
        const { top } = section.getBoundingClientRect();
        // Of two side by side, the one that the address names, or else the first.
        if (top <= line && (top > nearest || (top === nearest && location.hash === `#${section.id}`))) {
          nearest = top;
          current = `#${section.id}`;
        }
      }
      // Not through the router, which would scroll to the section, nor as a new step for the Back button.
      if (current !== location.hash) history.replaceState(history.state, '', location.pathname + location.search + current);
    };
    // Once scrolling rests, because browsers limit how often an address may change.
    const scrolled = () => {
      clearTimeout(timer);
      timer = window.setTimeout(update, 120);
    };
    addEventListener('scroll', scrolled, { passive: true });
    return () => {
      clearTimeout(timer);
      removeEventListener('scroll', scrolled);
    };
  }, []);
}
