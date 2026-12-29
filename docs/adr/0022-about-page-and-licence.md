# 0022. Say what the project stands for on an About page, and license the code under MIT

- **Status:** Accepted
- **Date:** 2026-12-29
- **Decided by:** Owner, for the values, the page and the licence. The wording, the questions and the layout were suggested.

## Context

The owner wrote down what Jalebi Geometry stands for: free, open source, without ads or tracking, without voiceover, and made to be shared from anyone’s own handle. None of it was on the site. The code was public but had no licence, so nobody could legally reuse it.

## Decision

- An About page at `/about`, linked from the app bar and the menu. The landing page stays as it is.
- Six collapsed questions at the end, only about things the page does not say above them.
- The code is under the MIT licence. Exported videos are free to share, with the name and logo in them, without asking or giving credit.

## Reasons

- The landing page works because people move something before they read. See [0006](0006-landing-page.md).
- “We don’t track you” is a promise the site can keep. “No telemetry” is not, because GitHub hosts it and may log visits.
- The page says plainly that AI helps build the site, that a person reviews every piece, and that the translations are AI-generated. The owner asked for corrections to come by email.
- Shared videos carry the name and logo, which helps more people find the site.

## Alternatives

- GPL, which would make others share their changes too.
- Reserving the name and logo. The owner tried it and dropped it, because it felt negative.
- Comparing startups with employees. It could put off students and teachers, so the page speaks of framing problems.
- “Vibe coded”, “foolish” and “greedy”, which lose their charm in translation.

## Consequences

- Adding analytics, ads or accounts would break a promise made on this page.
- Email addresses that people send for release news may be used for nothing else.
- The licence covers the logo files too, so others may reuse them.
- When native speakers have checked the translations, the last answer has to change.
