# 0005. Draw the logo as SVG, and offer dark and light themes

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, for SVG logos and for a theme setting. Which drawing to follow was suggested.

## Context

The logo existed as images only: a flat line version, a faceted version with gradients, and a banner with glow. The brand guide forbids gradients and glows, and names electric orange on charcoal as the main look.

## Decision

The flat line version is redrawn as SVG by `tools/build_logos.py`, with versions for dark and light backgrounds. The site is dark at first. People can choose light, or follow their device.

## Reasons

- The flat version is the closest to the brand guide.
- SVG stays sharp at every size.
- The brand guide has a light canvas for print and handouts, so a light theme fits it.

## Alternatives

- The faceted version and the glowing banner. Both break the rules of the brand guide.

## Consequences

- Colours are CSS variables in `src/styles/global.css`, set once for each theme.
- A few PNG files remain, because iPhone home screens and link previews do not accept SVG.
