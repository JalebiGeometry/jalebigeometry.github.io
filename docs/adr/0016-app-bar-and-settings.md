# 0016. Keep a short app bar, with one place for settings

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, for the contents and order of the bar. The menu’s contents were suggested, and later changed by the owner.

## Context

Sharing, email, Instagram, language, themes and music all needed a place, also on a phone.

## Decision

The bar stays at the top and is slightly transparent. From left to right, its icons are settings, email, link and Instagram. Settings holds the language, the theme, the export theme, the music and Remember My Choices.

At 1000 pixels and narrower, a menu button appears. The pages and Settings move into that menu, and Instagram always stays in the bar.

## Reasons

- Separate buttons for language, themes and everything else would not fit on a phone.
- Remembering a choice needs a visible place to change it later.
- The bar stays at the top so that its buttons are always in reach on the long landing page.
- The owner found the first icons awkward and chose a gear for settings and a chain link for sharing. No reason was recorded for the order.

## Alternatives

- Export Video in the bar. It was tried, and moved below the matrix, where the choices are made.
- The order share, email, Instagram and settings, which was replaced.
- Instagram in the menu on phones, which was replaced.

## Consequences

- Without Remember My Choices, settings last until the tab is closed. With it, they stay on that device, and export starts without asking.
- On phones up to 380 pixels wide, the email is only in the menu.
- The link button copies the address on a computer and opens the share sheet on a phone.
