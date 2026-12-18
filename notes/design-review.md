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

## Last-mile review, 2026-12-18

Reviewed the local [homepage](../index.html) at 1440 × 900, 1024 × 800,
768 × 1024, and 390 × 844, in both themes. Checked the benchmark facts
against the hub [README](https://github.com/nibzard/ohya#measured-recall)
at `d733bfb`. Tested the CSS fixes below by injecting a style element.
The repository files did not change.

Verified findings:

- The "Works with" band and the demo section each draw a rule. The two
  rules touch. `.works-band + .topic { border-top: 0 }` leaves one.
- The Devices section has a solid divider. The other sections have a
  dotted one.
- The footer box is 64 px wider than the content. Its text starts at
  x = 129. The page column starts at x = 160.
- `text-wrap: balance` narrows paragraphs. The demo lede uses 302 of
  447 px. `text-wrap: pretty` keeps the width and prevents one-word last
  lines, such as "sessions." in the hero.
- At 390 px, the eyebrow ends its first line with a separator. The
  closing heading breaks inside "in one command".
- At 1440 × 900, the install box is fully visible. The hero
  **Install ohya** link still scrolls 563 px, and the heading leaves
  the screen.
- `assets/macos-menu-bar.webp` is 1584 × 990. The `img` declares
  1312 × 802. The app window fills 46% of the image width, so its text
  is too small to read.
- The benchmark caveat puts a `p` before its `summary`, contains an em
  dash, and says "one test run". The README reports 12 questions with 3
  repeats each. "The 5 affected questions" refers to a follow-up after
  the `v0.6.0` recipe changes.
- The social preview lists three agents and contains an em dash.
- **Download .dmg** opens a README section, not a file.

Open question: Do "Ohya Cloud" and "Ohya.app" stay capitalized as
product names? [BRAND.md](https://github.com/nibzard/ohya/blob/main/BRAND.md)
asks for lowercase "ohya" in running text.

## Last-mile polish, 2026-12-18

Applied the last-mile review on the branch `last-mile-polish`, after
the owner's feedback:

- Use less text. Clarity comes from fewer words.
- Present current results only. Leave out history, such as the
  `v0.6.0` follow-up run.
- Lead with the pain points: an agent that runs out of tokens, a second
  opinion from a stronger model, and work that continues on a server or
  in a sandbox.

Changes:

- A strip after the agent logos names the three cases. The hero lede is
  one sentence: "The next agent picks up where the last one stopped,
  even in another tool or on another machine."
- Removed the demo, Quick start, and install ledes, one duplicate FAQ
  item (import time), the second sentence of the Devices lede, and the
  history in the benchmark caveat.
- Fixed the facts from the review: the agent answers in step 3, the
  meta description no longer offers Ohya Cloud, **Download the .dmg**
  opens the latest release, and the caveat is valid HTML.
- Cropped the macOS screenshot to 992 × 942 around the app window and
  resized the Antigravity icon to 60 px (32 KB to 3 KB).
- Applied the tested CSS. The "Works with" double rule went away with
  the new strip between the two sections.
- When the install box is on screen, the header and hero **Install**
  links highlight it and focus **Copy command** instead of scrolling.

Measured in Chromium at 1440 × 900 with the default state (details
closed, first tab selected):

| Text | Before | After |
| --- | --- | --- |
| Visible words | 852 | 808 |
| All words, including closed details and hidden tabs | 1,261 | 1,150 |

The new strip adds 63 words. No page overflow at 320, 390, 768, 1024,
1440, or 2560 px. Checked both themes.

The social preview now lists five agents. It came from a copy of hub
`scripts/brand-logo.py` with one changed line, rendered with headless
Chromium at 1280 × 640, because `rsvg-convert` is not installed here:

```diff
-        f'<text x="640" y="540" {font} font-size="28" fill="{SOCIAL["subtitle"]}">Claude Code · Codex · Pi  —  local-first · SQLite · MCP</text>'
+        f'<text x="640" y="540" {font} font-size="28" fill="{SOCIAL["subtitle"]}">Claude Code · Codex · Pi · Antigravity · OpenCode</text>'
```

The other generated SVGs match the hub files byte for byte.

Open questions:

- Apply the line above to the hub script, then regenerate
  `docs/assets/brand/` with `--png` on a machine with `rsvg-convert`.
- The preview uses a Helvetica stack. The site uses Geist. A Geist
  preview needs the font installed where the script runs.
- The macOS capture shows hub `v0.9.0` and "1 warning".
- "Ohya Cloud" and "Ohya.app" keep their capitals as product and file
  names. The alt text now writes "ohya" in lowercase.
- README **Publish** step 4 says "The service does not send emails."
  The [Worker](../worker/index.js) sends a confirmation through Resend
  for each new signup (line 71). The paragraph above step 4 agrees with
  the Worker.
