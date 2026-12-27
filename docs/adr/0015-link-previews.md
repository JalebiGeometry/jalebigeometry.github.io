# 0015. Write link previews into each page when building

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, for previews on every address. The method was suggested.

## Context

Apps such as WhatsApp show a title, text and picture for a link. They do not run the site’s code, so these details must be in the HTML.

## Decision

The build writes a title, description and picture tags into the HTML of every page in every language. The pictures are drawn by `tools/build_og.mjs`.

## Reasons

- It works with static hosting.

## Alternatives

- A picture for each matrix. That needs a server, because GitHub Pages sends the same file whatever follows the `?`.

## Consequences

- Every matrix shares one preview.
- There is no `og:url` tag, because some apps would then send people to an address without their matrix.
- A new catalog item needs its own picture.
