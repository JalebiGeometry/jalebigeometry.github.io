# 0007. Give every catalog item a number, one frame and two tabs

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner. The shared frame and the tab names were suggested.

## Context

The site will hold many visual learning pieces, for beginners and for advanced people.

## Decision

The catalog lists items with a serial number, such as 001, and has a search bar. Every item has the same frame with two tabs. **Play** uses characters and no numbers. **Numbers** shows the values.

An item fits in one window without scrolling wherever that is possible, and has no footer.

## Reasons

- Characters attract people without intimidating them, and advanced people still get numbers to play with.
- No reason was recorded for the serial numbers or for avoiding scrolling.

## Alternatives

- Letting each item design its own page.

## Consequences

- Serial numbers are never reused or changed.
- An item is one folder in `src/experiences`, which receives only the tab to show. The README explains how to add one.
- Search looks at texts in the chosen language, and at extra keywords in English.
- On small phones, some items may still scroll.
