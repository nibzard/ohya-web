# ohya-web

The website of ohya. One static page with no build step, no dependency,
and no request to another host. The page shows the path to the first
value: one command, one wait, one question.

The facts on the page come from the hub repository `ohya` at `d733bfb`
(`v0.11.0`) and from the control plane repository `ohya-cloud` at
`40da79c`. Read [Facts and sources](#facts-and-sources) before you change
a number.

## What the page does

- **One call to action.** The install box at the top has three tabs:
  Terminal, Homebrew, and Your agent. One accent button copies the text of
  the selected tab. The section "Install" at the end of the page repeats
  the box with two tabs, Terminal and Homebrew.
- **An example answer in the hero.** A chat shows one question and one
  answer with event IDs. The word "Example." is next to it, because the
  dates, the IDs, and the text are invented.
- **A prompt for a coding agent.** The tab "Your agent" holds a prompt.
  The agent installs ohya, checks it, and shows one memory from past
  sessions.
- **A link on each topic.** The link "Read more on GitHub" opens the
  part of the hub README that matches the topic.
- **The cloud is optional.** The page shows "Not open yet" and no payment.
  The service has no sign-in, and no payment can complete today.
- **No tracking.** The page sets no cookie and loads no script from
  another host. The browser stores one value, the selected theme, under
  the key `ohya-theme`.

## Files

| Path | Content |
| --- | --- |
| `index.html` | All the text, the structure, and one inline file of icons |
| `styles.css` | The style tokens, the two themes, the two font stacks, the diagrams, and the rules for narrow screens |
| `app.js` | The theme switch, the tabs, and the copy buttons |
| `assets/brand/` | The logo, the icon, and the social preview, with their license |

## Preview

1. Run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory.
2. Open `http://127.0.0.1:8000/` in a browser.
3. To stop the server, press `Ctrl+C`.

You can also open `index.html` directly in a browser.

## Publish

1. Complete the list in [Before you publish](#before-you-publish).
2. Put the directory in the repository that your host serves, or upload
   it to a static host. GitHub Pages, Cloudflare Pages, and Netlify need
   no configuration.
3. Open the page on the domain. Select each of the three tabs of the
   install box at the top, and copy the command of each one. Do the same
   for the two tabs of the section "Install".

Every path in `index.html` is relative. The page also works under a
subpath, for example `example.com/ohya/`.

## Before you publish

- [ ] Add the domain. Set these three values in `<head>`:

      ```html
      <link rel="canonical" href="https://YOUR-DOMAIN/">
      <meta property="og:url" content="https://YOUR-DOMAIN/">
      <meta property="og:image" content="https://YOUR-DOMAIN/assets/brand/social-preview.png">
      ```

      The third line replaces the relative `og:image` that is there now.
      Some social networks ignore a relative image.
- [ ] Read [Confirm these statements](#confirm-these-statements).
- [ ] If a release is newer than `v0.11.0`, check the download size in
      topic 01.
- [ ] When Ohya Cloud opens, change four places: the badge "Not open yet",
      the line of the price, the line "Start local today", and the answer
      "Is it free?" in the FAQ. Then add the step of enrollment.

## Edit the page

- The text is in `index.html`.
- The install command is in 8 places. Search for `install.sh`. The
  places are the hero (the code and two copy values), the agent prompt,
  the section "Install" (the code and two copy values), and the footer.
- The Homebrew command is in five places: the hero (the code and one
  copy value), the section "Install" (the code and one copy value), and
  the footer.
- A copy button reads three attributes:

  | Attribute | Content |
  | --- | --- |
  | `data-copy` | The text that goes to the clipboard |
  | `data-copy-text` | The text of the button. An icon button has no value, so its text does not change. |
  | `data-copy-say` | The words of the message "Copied … to the clipboard." |

  An icon button also needs `aria-label`.
- The colors and the fonts are the custom properties at the top of
  `styles.css`. The accent color is `--accent` in each theme. Use the
  accent for the copy button, the event IDs, and the ohya column of the
  benchmark only. Use `--ink` for other marks.
- The text uses `--sans`, a stack of system fonts. Code, commands,
  labels, and terminal examples use `--mono`. The list of selectors for
  `--mono` is above the rule for `button`. The page loads no web font.
- The rules for narrow screens start at the line `/* Narrow screens */`.
  The widths are 1080, 860, 720, 640, and 520 px.
- Each bar of the benchmark table has `style="--v: NN%"`. The largest
  value of a row is 100%.
- The page works with scripts off. The `noscript` element in `<head>`
  stacks the panes and hides the buttons that need a script. Keep it in
  agreement with the markup when you add a tab box.

## Facts and sources

Line numbers are for `ohya` at `d733bfb` and for `ohya-cloud` at
`40da79c`.

| Statement on the page | Source |
| --- | --- |
| The two install commands, the systems, and "verifies the release" | Hub `README.md:36-63` |
| Download of 27 to 30 MB | Assets of the release `v0.11.0`: 27.3 MB (linux amd64), 27.4 MB (darwin arm64), 29.7 MB (darwin amd64) |
| "Reads the sessions that are already on your disk" | Hub `README.md:36-63` |
| Import in 25 seconds, or 4.2 to 7.4 minutes, for 40,020 events | Hub `docs/performance.md:426-460`, Workload 4 |
| The first question | Hub `README.md:68-72` |
| The agents, the three stages, the two tools | Hub `README.md:121-130` |
| The history of OpenCode 2.x | Hub `README.md:81` |
| `ohya rederive` | Hub `README.md:237-255` |
| The four questions | Hub `README.md:140-151` |
| The layout of the search example | Hub `cmd/ohya/recall.go:1082-1114` and `docs/reference.md:996-1000` |
| The table and the percentages of the benchmark | Hub `README.md:257-312` |
| "The hub opens no port" | Hub `docs/reference.md:356-358` |
| The replacement of secrets in a result | Hub `ARCHITECTURE.md:691-696` |
| The retention policy, `ohya purge`, `ohya uninstall` | Hub `README.md:237-255` and `README.md:461` |
| Tool definitions under 8 KB | Hub `README.md:237-255` |
| Encrypted backups off-site | `ohya-cloud` `docs/threat-review.md:26-29` and `docs/pilot-limits.md:12` |
| The export of a hub | `/notes/2026-12-17-ohya-cloud-enrollment-path-and-polar-api.md`, lines 97-138 |
| $5 a month | `ohya-cloud` `internal/billing/polar.go:34-55`, the plan `standard_monthly` |

## Confirm these statements

Each item is correct to the best of my reading on 2026-12-17. Each one is
also a decision of the owner.

1. **Usage report.** The page says "No account, and no usage report leaves
   your machine." The hub has an HTTP client for the replica, for the
   cloud, and for the migration only (`internal/replica/client.go`,
   `internal/cloudclient/client.go`, `internal/cloudclient/replica.go`,
   `internal/migrate/migrate.go`). The installer downloads from
   `https://github.com/nibzard/ohya/releases` only, so GitHub sees the
   request. The hub writes a local usage record for each call of `sql`
   and `annotate` (hub `README.md:168-170`). That record stays in
   `hub.db`. Confirm that this is the policy.
2. **Price and state of Ohya Cloud.** "$5 a month" is the plan
   `standard_monthly`. The plans `standard_annual` ($60) and
   `founders_annual` ($30) are not on the page.
3. **Export.** An active subscriber can export the hub. After a
   cancellation, the window of the export is 30 days.
4. **Atuin.** The table names Atuin `v18.25.1`. The numbers are in the hub
   README. Confirm that you want the name on this page too.
5. **Import time.** The measurement in Workload 4 goes through `ohya
   join`, from a device to a hub. A local import can take a different
   time. The install time was not measured for this page.
6. **Examples.** The event IDs, the times, the excerpts, and the answers
   in the terminal examples are invented. Each example has the word
   "Example." near it.
7. **Not on the page.** The macOS menu bar app (hub `README.md:91-112`).
8. **Name.** "Ohya Cloud" follows hub `docs/reference.md:38`. The name in
   the footer follows `LICENSE` and `BRAND.md` of the hub.

## Brand assets

The files in `assets/brand/` are copyright Niko, all rights reserved. The
MIT License does not apply to them. Read `assets/brand/LICENSE`.

The owner of the copyright permits the use of the files on this site.
Another person needs written permission to copy, modify, distribute, or
use them. Keep the `LICENSE` file in the directory. The rules for the
logo and the icons are in `BRAND.md` of the hub repository.

## Verification of 2026-12-17

The checks ran in Chromium without a display, after the redesign of the
hero, the fonts, and the section "Install".

- Widths from 320 px to 2560 px, in the light theme: no horizontal
  overflow. The dark theme was checked by eye at 1440 px.
- The three tab boxes: a tab selects its pane and sets the text of the
  copy button.
- One copy button, with a real click: the message of the live region.
  The 4 copy buttons use the same code.
- Each link to a part of the page has a target. No `id` is used twice.

Not tested again after the redesign: the keyboard, and the page with
scripts off. The rules in `noscript` use the same classes as before.

Not tested: Firefox, Safari, a phone, a screen reader, and the preview of
a link on a social network.
