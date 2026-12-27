# 0001. Record decisions in the repository

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** The owner asked for the records. The form was suggested.

## Context

The site took shape quickly, through many rounds of feedback. The code shows what was built, but not why, or what was tried and dropped.

## Decision

Keep one short Markdown file per decision in `docs/adr`, numbered in order, with an index. Each one says who made the choice. A decision that replaces another gets a new record, and the old one is marked as superseded.

## Reasons

- Reasons stay beside the code they explain, and are reviewed with it.
- Knowing whether the owner chose something or only went along with a suggestion shows how freely it can be changed.

## Alternatives

- One long design document. It is harder to update without losing the history.

## Consequences

- A change that reverses a decision needs a new record in the same pull request.
- The repository is public, so records leave out names, private links and quotes from chats.
