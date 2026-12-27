# 0017. Generate Carnatic music for exported videos

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, for music, Carnatic instruments and combining them. The raga and the way they fit together were suggested.

## Context

The owner wanted music in exports, chosen by the visitor, that helps people focus. The brand guide asks for silent videos, so this changes that rule.

## Decision

A thampura, a veena, a flute and a mridangam, in any combination. The thampura and veena are on at first. All four play the raga Mohanam on the same keynote and beat, and the melody climbs and returns with the movement of space. The browser generates every sound (`music.ts`).

## Reasons

- A thampura drone is calm and suits focus.
- One raga, keynote and beat mean that every combination fits.
- Generated sound has no recordings to license, and Instagram can block videos that use protected music.

## Alternatives

- The sound of a reel that the owner gave as an example. Its audio is not ours to use.
- Bells and harp. The owner asked for Carnatic instruments instead.
- Fixed presets. Free combinations replaced them.
- Letting people write their own notes. The owner ruled this out.

## Consequences

- The videos still have no speech, so they need no translation.
- The movement was shifted by up to 0.12 seconds, so that arrival and return fall on a beat.
- A browser without an AAC encoder downloads one. If that fails, the video is made without music, and the page says so.
- The sound was checked by measurement and not by ear while it was built.
