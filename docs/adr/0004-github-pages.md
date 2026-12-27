# 0004. Publish on GitHub Pages at jalebigeometry.in

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, for GitHub and the address. Publishing through GitHub Actions was suggested and the owner switched it on.

## Context

The owner has both jalebigeometry.in and jalebigeometry.com, and a GitHub organisation. A GitHub Pages site takes one custom domain.

## Decision

`jalebigeometry.in` is the main address. Every push to `main` builds the site and publishes it through `.github/workflows/site.yml`. Pull requests only build.

## Reasons

- The app has to be built, and publishing straight from the branch would serve its source files.
- No reason was recorded for choosing .in over .com.

## Alternatives

- jalebigeometry.com as the main address. It was suggested because the idea is meant to cross regions.
- Publishing from the branch. This worked for the first static page only.

## Consequences

- Merging is publishing. There is no staging site.
- The Pages source must stay on GitHub Actions. When the app was first merged before that switch, unbuilt files replaced the live site and the domain was disconnected for a while.
- GitHub Pages cannot rewrite addresses, so the build writes an HTML file for every page in every language, and the app itself serves as the 404 page.
- The repository is public.
