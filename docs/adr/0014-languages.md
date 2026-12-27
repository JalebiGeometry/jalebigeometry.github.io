# 0014. Offer 19 languages, and only ones we can stand behind

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** Owner, for the scope and for removing Urdu and Sanskrit. Which other languages were certain enough was judged while translating.

## Context

The owner asked for all well-known languages, including all Indian ones, and then for major ones only, leaving out any that were uncertain.

## Decision

English, Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Punjabi, French, German, Spanish, Italian, Portuguese, Russian, Japanese, Korean and Simplified Chinese. Each has its texts in one file in `src/i18n`, and its own addresses, such as `/ta/`.

`?lang=ta` on any address also opens that language.

## Reasons

- A wrong word for a mathematical idea could mislead a learner, so fewer languages are better than doubtful ones.
- A path for each language lets link previews be in that language. See [0015](0015-link-previews.md).

## Alternatives

- All 22 scheduled Indian languages. Too many were uncertain.
- Urdu. The owner removed it, and no reason was recorded. It would also have needed a right-to-left layout.
- Sanskrit. Modern interface words do not always have a settled term.
- Assamese, wanted only if we were confident, and Odia. Neither was certain enough once written.
- Nepali. It was offered and not chosen.
- The language in the query only. Link previews could then not be translated.

## Consequences

- **No native speaker has checked the translations yet.**
- The language appears twice in an address, in the path and in `lang`.
- The build stops if a text is missing in any language.
- Titles in exported reels are translated too.
