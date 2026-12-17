# Design review, 2026-12-17

Reviewed the local [homepage](../index.html) at 1440 × 900 and 390 × 844.

- The desktop hero shows the sample answer beside the heading. The mobile
  [layout](../styles.css) shows the installer before the answer.
- At 390 pixels wide, the header hides the section links. The questions
  section starts 4,869 pixels down. The FAQ starts at 10,167 pixels.
- The [form handler](../app.js) rejects signups when the endpoint is empty.
  The local page sets an empty endpoint.

Open question: Does the deployed site supply a waitlist endpoint?

## After the redesign, 2026-12-17

The [homepage](../index.html) now shows the example before setup and offers
a mobile menu. The page measures 7,650 pixels at 390 × 844 with details
closed, down from 11,952. Cloud links to GitHub and collects no email.
The deployment diagrams expand on demand. No page overflow appeared at
320, 390, 540, 980, 1100, or 1440 pixels with details open.

## Cloud signup, 2026-12-17

The [hero and navigation](../index.html) now link to the signup form.
The [server](../server.py) stored a browser signup and a case variant as
one row. It rejected an invalid address. Live hosting remains unverified.

## Cloud discovery, 2026-12-17

The [homepage](../index.html) now pairs installation with the demo.
The Cloud link opens the deployment details. The planned price remains
visible when collapsed. A mobile signup succeeded on the local server.
Live deployment remains unverified.

## Motion review, 2026-12-17

Compared [Query](https://bolt.new/query) with the local [homepage](../index.html)
at 1440 × 900. Query cycles through halftone objects, brings its tilted
preview upright on scroll, and stages sample queries. Its header becomes
a compact white bar. Section titles reveal behind moving blocks.

Ohya already uses a 180 ms panel reveal and 160 ms button transitions in
[styles.css](../styles.css). Preserve immediate access to the install command.
Open question: Does connecting the answer to its sources help new visitors
understand cross-session recall?

## Motion implementation, 2026-12-17

The [page](../index.html) uses local [Geist 1.10.0](https://www.npmjs.com/package/geist/v/1.10.0)
fonts under the [included license](../assets/fonts/LICENSE.txt). The browser
loaded both faces. Verified the replay, tab navigation, copy feedback and
Cloud link in Chromium. With reduced motion enabled, the example remained
visible and the browser reported zero active animations after navigation.
Other browser engines remain untested.

## Shopfront handoff, 2026-12-17

The [upstream recording](https://github.com/nibzard/ohya/tree/eb5b3001d8f9ace93cc2bd4a09c600e2900f2de5/demo)
uses a sample shop and an isolated hub. At 0:18 Claude Code reports the
date change. At 0:24 the developer asks Codex about earlier decisions.
At 0:33 Codex cites events 5 and 62. The answer also uses current files.
The [hero](../index.html) condenses this exchange.

Chromium started the unseekable local video at zero for every chapter.
After adding byte ranges to the [server](../server.py), all three starts
worked. Verify the deployed host also returns partial responses.

## Devices and Cloud, 2026-12-17

The [page](../index.html#devices) illustrates three agents on paired devices.
The example uses the [shared hub model](https://github.com/nibzard/ohya#share-memory-across-machines).
The recorded Shopfront session remains a separate single-machine example.

Verified the three device selections, reduced motion, the footer link and
a temporary local signup. Widths from 320 to 1440 pixels had no page overflow.
Live signup storage remains unverified.
