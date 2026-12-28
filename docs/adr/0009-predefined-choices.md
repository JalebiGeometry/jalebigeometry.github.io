# 0009. Keep the matrix to a few clear choices

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner. The set of 25 characters, the limits and the step were suggested.

## Context

The open playground ([0008](0008-open-ended-matrix.md)) let people drag, draw and pick ready-made moves. The owner asked for a simple page with only predefined options, and to keep to the topic.

## Decision

**Play:** the top row of the matrix is always the cat and the hen. Under each, people choose whose place it goes to, from the 25 characters on the grid. There are two sets, animals and shapes.

**Numbers:** no characters. The axes are X and Y, and each column is named and coloured as the unit vector it moves. Values go from −2 to 2, in steps of 0.5 or typed.

Both tabs start with [0, 2] and [−2, 0], a quarter turn with a doubling, which sends the cat to the kitten and the hen to the chick.

## Reasons

- A matrix read as “who goes where” needs no numbers.
- Seeing each column as the place where a unit vector lands is the idea to take away. Determinants and eigenvalues are other topics.
- The limits keep every arrow inside the picture.
- No reason was recorded for the starting values.

## Alternatives

- Dragging, ready-made moves, drawing and slow motion, which were removed.
- Steps only, without typing. Typing was left out at first, and added when the owner asked.
- [0, 1] and [−1, 0] as the start of Numbers. It was used for a short time.

## Consequences

- People can still flatten space, by sending both to the same line. That is a real result, so it is allowed.
- Since [0019](0019-one-input-at-a-time.md) this needs the lock to be off first.
- Animals and shapes keep their form while space bends, so that they stay recognisable. Only their positions follow the matrix.
- This departs from the brand guide, which still lists the removed features.
