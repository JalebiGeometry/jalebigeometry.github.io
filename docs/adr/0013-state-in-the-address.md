# 0013. Keep every choice in the address

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner. The names of the parameters and the # links were suggested.

## Context

People should be able to share exactly what they see, and return to it.

## Decision

`mode` says animal, shape or number, and `m` holds the matrix column by column, always as numbers: `/catalog/matrix?mode=animal&m=0,2,-2,0`. On the landing page, the # follows the section being read. Every address also names its language with `lang`. Any change shows in the address at once.

## Reasons

- No reason was recorded for always using numbers. It does give animals, shapes and numbers one format.
- The address is all that is needed, so sharing works without accounts or a server.

## Alternatives

- A separate Copy Link button under the animation. It was removed, because the link button in the app bar does the same.
- The names of the animals in the address.

## Consequences

- Changes replace the address instead of adding to the history, so Back still leaves the page in one press.
- These addresses are public. Older forms, such as `?view=numbers`, have to keep working.
- Values that are out of range move to the nearest allowed one, and unreadable ones give the default.
