# 0019. Start with one thing to move

- **Status:** Accepted
- **Date:** 2026-12-28
- **Decided by:** Owner. Showing the second unit vector as a result, how shared links open and how zero is handled were suggested.

## Context

Reels bring people to the site. There, they should play first and move on to Numbers. With two free unit vectors ([0009](0009-predefined-choices.md)), random choices often flattened space to a line or a point, which looked poor and explained little.

## Decision

One lock button sits between the two unit vectors, in both tabs, and is on at first. While it is on, people move only the first unit vector. The second follows, a quarter turn counterclockwise and equally long: [a, b] gives [−b, a]. It is shown as a result, without controls.

With the lock off, both move freely, as before. Turning the lock on again straightens the second one.

## Reasons

- First-time learners grasp one input more easily than two.
- Space then only turns and grows, so it always looks whole.
- The partner of a place on the grid is also on the grid, so Play always has a character for it.

## Alternatives

- One lock for the angle and another for the length. The owner wanted a single button.
- Letting either unit vector lead while locked. That still shows two inputs.

## Consequences

- Stretching, slanting, mirroring and flattening need the lock to be off.
- A shared link opens with its own matrix, so the lock starts off if that matrix has no right angle or unequal lengths. The lock itself is not in the address.
- [0, 0] has no direction. While locked, the steps in Numbers skip it, and typing it changes nothing.
