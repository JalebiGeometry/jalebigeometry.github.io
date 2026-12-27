# 0018. Offer one volume, and one for each instrument on request

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner. Turning loud mixes down was suggested.

## Context

Instruments could only be switched on or off. The owner wanted a volume before exporting, simple for most people and detailed for advanced ones.

## Decision

One slider sets all of the music. A button beside it opens a slider for each instrument, and the shared slider then keeps the balance between them. Changes are heard at once while Listen plays, and the video is exported at the same levels.

The volume starts at 25 out of 100.

## Reasons

- Most people need one slider, and the detail stays out of their way.
- A mix that is too loud is turned down as a whole, so it never distorts and the balance stays the same.

## Alternatives

- Only a slider for each instrument.
- A starting volume of 70, which was the first value, and then 10, which measured as very quiet. The owner chose each change, and no reason was recorded for 25.

## Consequences

- The level follows the square of the volume, because hearing is not linear. So 25 is much quieter than a quarter of the full level.
- A volume that someone has already saved is kept when the starting value changes.
