# 0010. Make videos in the visitor’s browser

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, for video export from both tabs. The owner asked about Remotion, and the approach was suggested.

## Context

Both tabs must export a branded video that is ready for Instagram. The site has no server.

## Decision

The site draws each frame on a canvas and encodes it with the browser’s own encoder, through `mediabunny`. The result is an H.264 MP4 of 9 seconds at 30 frames per second, which loops.

## Reasons

- It needs no server, and nothing is uploaded.
- It was already working when Remotion was considered.
- [Remotion’s browser version](https://www.remotion.dev/docs/client-side-rendering/) uses the same encoder underneath, supports only part of HTML and reports each export to Remotion.

## Alternatives

- Remotion. It could still suit polished, scripted videos made by us.
- Rendering on a server, which would need one.

## Consequences

- A browser that cannot make H.264 gets a WebM file and a note that Instagram may refuse it.
- How long an export takes depends on the visitor’s device.
- `mediabunny` is loaded only when someone exports.
