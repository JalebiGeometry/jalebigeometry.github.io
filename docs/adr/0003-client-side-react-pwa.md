# 0003. Build a client-side React app that installs and works offline

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, who asked for a client-side PWA with routing, in React or Flutter. React, Vite and TypeScript were suggested.

## Context

The first landing page was a static HTML page. The site needed several pages, interactive pieces and video export.

## Decision

A React and TypeScript app built with Vite and routed with React Router. A service worker makes it installable and stores it for offline use. There is no server of our own.

## Reasons

- The brand guide already named React.
- Everything runs on the visitor’s device, so hosting is static files, and nothing that visitors make is uploaded.

## Alternatives

- Flutter, which the owner also named. It was passed over because the brand guide called for React.

## Consequences

- Each catalog item is loaded only when it is opened, so the first page stays small.
- A returning visitor may see the previous version once, until the service worker has updated.
- A language works offline only after it has been opened once.
