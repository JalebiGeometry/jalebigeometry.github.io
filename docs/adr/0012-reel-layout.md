# 0012. Export one kind of reel, with almost no words

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, over about ten rounds of drawings before any code was changed.

## Context

The owner asked for 9:16 reels only, with clear branding and nothing important under Instagram’s buttons. The first reel looked small in the middle of the frame, with large empty bands. The owner then asked to settle the design before touching code, in dark and light.

## Decision

From top to bottom, a reel has the logo and site name, then the matrix beside the title, then the animation, which fills the rest. The title, the logo and the site name are its only words. Movement starts on the first frame.

People choose dark or light when they export. Dark is chosen at first.

## Reasons

- The matrix explains the reel, so it comes first, on the left, where most people start to read.
- Orange always means the cat or the X vector, which lets people follow one colour from the matrix into the movement.
- Instagram’s white buttons are hard to see on a light reel, so dark is the better start.

## Alternatives

- The animation filling the screen, with the title and matrix on cards.
- The matrix below the animation, or at the very bottom, where Instagram’s caption would cover it.
- A full-width orange band or an orange card behind the title. They drew the eye away from what moves.
- The number 001 in the reel. It took emphasis from the title.
- A label that says Play or Numbers. The matrix already shows the difference.
- Pictures of space before and after, which added clutter.
- Longer headlines and legends in words. They would not reach people of every language.
- A QR code at the end. A link works on the phone that people are already holding.

## Consequences

- Instagram does not publish where its buttons are on ordinary reels. The margins in `film.ts` come from measurements by others and one screenshot.
- Instagram’s labels at the top can cover the logo. That was accepted, because the account name is already shown there.
- A reel promoted as an ad has more covered at the bottom.
