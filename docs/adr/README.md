# Decision records

Why the Jalebi Geometry site is the way it is: one short record for each decision, with its reasons and what was tried or turned down.

| No. | Decision | About | Status |
| --- | --- | --- | --- |
| [0001](0001-record-decisions.md) | Record decisions in the repository | How these records work | Accepted |
| [0002](0002-feel-before-numbers.md) | Let people feel an idea before they see numbers | The idea behind every other choice | Accepted |
| [0003](0003-client-side-react-pwa.md) | Build a client-side React app that installs and works offline | React, Vite, TypeScript, service worker | Accepted |
| [0004](0004-github-pages.md) | Publish on GitHub Pages at jalebigeometry.in | Hosting, domain, deployment | Accepted |
| [0005](0005-logo-and-themes.md) | Draw the logo as SVG, and offer dark and light themes | Brand look on screen | Accepted |
| [0006](0006-landing-page.md) | Use the landing page for the philosophy only | What the first page is for | Accepted |
| [0007](0007-catalog-and-two-tabs.md) | Give every catalog item a number, one frame and two tabs | How items are organised | Accepted |
| [0008](0008-open-ended-matrix.md) | Make the matrix an open playground | Dragging, presets, drawing, eigenvalues | Superseded by [0009](0009-predefined-choices.md) |
| [0009](0009-predefined-choices.md) | Keep the matrix to a few clear choices | The matrix as it is now | Accepted |
| [0010](0010-export-in-the-browser.md) | Make videos in the visitor’s browser | No server and no Remotion | Accepted |
| [0011](0011-posts-and-reels.md) | Export silent posts and reels | 4:5 and 9:16, without sound | Superseded by [0012](0012-reel-layout.md) and [0017](0017-carnatic-music.md) |
| [0012](0012-reel-layout.md) | Export one kind of reel, with almost no words | The 9:16 design and what was dropped | Accepted |
| [0013](0013-state-in-the-address.md) | Keep every choice in the address | Links that reopen the same matrix | Accepted |
| [0014](0014-languages.md) | Offer 19 languages, and only ones we can stand behind | Which languages, and why not others | Accepted |
| [0015](0015-link-previews.md) | Write link previews into each page when building | Titles and pictures when sharing | Accepted |
| [0016](0016-app-bar-and-settings.md) | Keep a short app bar, with one place for settings | Icons, order, menu, Settings | Accepted |
| [0017](0017-carnatic-music.md) | Generate Carnatic music for exported videos | Instruments, raga, no recordings | Accepted |
| [0018](0018-volume.md) | Offer one volume, and one for each instrument on request | Shared slider, starts at 25 | Accepted |
| [0019](0019-one-input-at-a-time.md) | Start with one thing to move | The lock between the unit vectors | Accepted |
| [0020](0020-text-on-request-and-logo-at-the-origin.md) | Show explanations on request, and the logo at the origin | Item pages | Accepted, text changed by [0021](0021-explain-the-idea-and-name-the-tabs-by-it.md) |
| [0021](0021-explain-the-idea-and-name-the-tabs-by-it.md) | Explain the idea, not the controls | Tab names and description | Accepted |
| [0022](0022-about-page-and-licence.md) | Say what the project stands for on an About page, and license the code under MIT | About page, FAQ, licence | Accepted |

## Who decided

- **Owner** means that the person who runs Jalebi Geometry asked for it or chose it.
- **Suggested** means that Claude, the AI assistant that built the site, proposed it. The owner merged it into the site, but may never have weighed it separately, so it is easier to change.

Where a record says that no reason was recorded, nobody wrote one down at the time.

## Where the site departs from the brand guide

- Videos have music. See [0017](0017-carnatic-music.md).
- Dragging, drawing, slow motion, determinants and eigenvalues are gone from the matrix. See [0009](0009-predefined-choices.md).
- Exports are 9:16 reels, not 4:5 posts. See [0012](0012-reel-layout.md).

## Still to check

- A native speaker has to read each translation.
- Exported reels have to be looked at in Instagram, on a phone.
- The site has only been tested in Chromium, not in Safari or Firefox.
- Someone has to judge the music by ear.

## Add a record

Copy the newest file, take the next number and keep the same headings. If it replaces an older decision, set the status of that one to “Superseded by” with a link. Then add a row above.
