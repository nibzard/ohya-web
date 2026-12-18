# ohya-web

The website of ohya. One static page with no build step, no dependency,
and no request to another host. The page shows the path to the first
value: one command, one wait, one question.

The facts on the page come from the hub repository `ohya` at `d733bfb`
(`v0.11.0`) and from the control plane repository `ohya-cloud` at
`40da79c`. Read [Facts and sources](#facts-and-sources) before you change
a number.

## What the page does

- **Install ohya.** The install box at the top has three tabs:
  Terminal, Homebrew, and Your agent. One accent button copies the text of
  the selected tab. The section "Install" at the end of the page repeats
  the same three-tab box.
- **When ohya helps.** Three short cases follow the agent logos: an agent
  that runs out of tokens, a second opinion from a stronger model, and a
  server or sandbox that continues the work.
- **A recorded handoff.** The hero condenses the Shopfront session.
  The demo pairs playback with three chapter buttons and text excerpts.
  Serve the video with byte range support so chapter links can seek.
- **A prompt for a coding agent.** The tab "Your agent" holds a prompt.
  The agent installs ohya, checks it, and shows one memory from past
  sessions.
- **A link on each topic.** The link "Read more on GitHub" opens the
  part of the hub README that matches the topic.
- **Illustrated handoff.** Select a device to see an example of a query
  through a shared hub. This diagram is separate from the recorded demo.
- **Join the Cloud waitlist.** The Cloud link goes to the visible signup
  form beside the local and self-hosted options.
- **No tracking.** The page sets no cookie and loads no script from
  another host. The browser stores one value, the selected theme, under
  the key `ohya-theme`.

## Files

| Path | Content |
| --- | --- |
| `index.html` | All the text, the structure, and one inline file of icons |
| `styles.css` | The style tokens, the two themes, the two font stacks, the diagrams, and the rules for narrow screens |
| `server.py` | Website and Cloud signup endpoint for local previews |
| `worker/index.js` | Cloudflare Worker: Cloud signup endpoint and video byte ranges |
| `wrangler.jsonc`, `.assetsignore` | Cloudflare Worker settings and the list of private files |
| `migrations/` | The D1 schema of the `waitlist` table |
| `app.js` | The theme switch, the tabs, the copy buttons, and the mobile menu |
| `motion.js` | The canvas animations: memory foam, recall, beam, core plane, the braided device map routes, and index gate |
| `assets/brand/` | The logo, the icon, and the social preview, with their license |
| `assets/icons/antigravity.png` | The Antigravity logo, 60 px for a 20 px icon. The other agent logos are inline symbols in `index.html`. |
| `assets/macos-menu-bar.webp` | The screenshot of the macOS menu bar app, cropped to the app window from hub `docs/assets/macos-menu-bar.webp` |

## Preview

1. Run `python3 server.py` in this directory.
2. Open `http://127.0.0.1:8173/` in a browser.
3. To stop the server, press `Ctrl+C`.

Use Python 3.9 or later. A static preview cannot save signups.

## Publish

The site runs at https://ohya.cloud as the `ohya-web` Worker on
Cloudflare. `www.ohya.cloud` redirects to it. Signups go to the
`ohya-waitlist` D1 database. Porkbun registers the domain, and its
name servers point to Cloudflare.

For each new signup, the Worker also adds a contact to the Resend
segment **Ohya Cloud waitlist** and sends one confirmation email from
`hello@ohya.cloud`. A repeat signup sends nothing. The Resend API key is
the Worker secret `RESEND_API_KEY`. `wrangler.jsonc` sets the sender and
the segment ID. To announce the launch, send a Resend broadcast to that
segment. `server.py` saves signups but does not call Resend.

1. Complete [Before you publish](#before-you-publish).
2. Run `npx wrangler deploy` in this directory.
3. If you add a file to `migrations/`, run
   `npx wrangler d1 migrations apply ohya-waitlist --remote`.
4. Test signup, then read the table with
   `npx wrangler d1 execute ohya-waitlist --remote --command "SELECT * FROM waitlist"`.
   The table records each normalized email once with a UTC timestamp.
   The service does not send emails.
5. Check all three installation tabs and the copy buttons.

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
      Quick start.
- [ ] When Ohya Cloud opens, update the deployment comparison and the
      answer to "Is it free?".

## Edit the page

- The text is in `index.html`.
- The install command is in 8 places. Search for `install.sh`. The
  places are the hero (the code, two copy values, and the agent prompt)
  and the section "Install" (the code, two copy values, and the agent
  prompt).
- The Homebrew command is in 4 places: the hero (the code and one copy
  value) and the section "Install" (the code and one copy value).
- A copy button reads three attributes:

  | Attribute | Content |
  | --- | --- |
  | `data-copy` | The text that goes to the clipboard |
  | `data-copy-text` | The text of the button. An icon button has no value, so its text does not change. |
  | `data-copy-say` | The words of the message "Copied … to the clipboard." |

  An icon button also needs `aria-label`.
- The colors and the fonts are the custom properties at the top of
  `styles.css`. The accent color is `--accent` in each theme. Use the
  accent for the copy button, the event IDs, the ohya column of the
  benchmark and the number in its heading, the multi-device hub, and Ohya
  Cloud. Use `--ink` for other marks.
- The page loads Geist and Geist Mono locally from `assets/fonts/`.
  The variable fonts come from [Geist 1.10.0](https://www.npmjs.com/package/geist/v/1.10.0).
  Keep the [font license](assets/fonts/LICENSE.txt) with the files.
- The hero example plays once and has a replay button. The demo, diagrams,
  and benchmark highlights play on first view. Reduced motion keeps the
  final content visible and hides the replay button.
- `motion.js` draws the canvas figures. Everything in them is gray
  except the one memory that matters, which uses `--accent`. A sketch
  runs only while it is on screen. With reduced motion, each figure
  shows one still frame, and the hero shows the static chat. Without a
  script, the page keeps the static chat and the SVG routes of the
  device map.
- The rules for narrow screens start at the line `/* Narrow screens */`.
  The widths are 1080, 960, 860, 720, 640, and 520 px.
- The benchmark table holds numbers only, so it fits a phone screen
  without a change of layout. The ohya column has the class `col-ohya`.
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
| "Reads the sessions already on disk" | Hub `README.md:36-63` |
| Import in 25 seconds, or 4.2 to 7.4 minutes, for 40,020 events | Hub `docs/performance.md:426-460`, Workload 4 |
| The first question | Hub `README.md:68-72` |
| The agents, the three stages, the two tools | Hub `README.md:121-130` |
| "Codex reads that session and takes over" | Hub `internal/mcpserver/server.go:22`: agents run a handoff check at the start of work |
| A server or sandbox continues with the full history | Hub `README.md:191-198` (`repo` matches across devices) and `README.md:202-231` (`install.sh --join-code-env` pairs without a prompt) |
| The history of OpenCode 2.x | Hub `README.md:81` |
| `ohya rederive` | Hub `README.md:237-255` |
| The handoff, event IDs and excerpts | [Shopfront recording and build instructions](https://github.com/nibzard/ohya/tree/eb5b3001d8f9ace93cc2bd4a09c600e2900f2de5/demo) |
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

1. **Usage report.** The page says "no account or telemetry". The hub
   has an HTTP client for the replica, for the cloud, and for the
   migration only (`internal/replica/client.go`,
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
6. **Recording.** The video uses an isolated sample project. The upstream
   recording speeds up agent work and typing. The local MP4 uses the same
   video stream with metadata at the front. The poster comes from 0:33.
7. **The macOS menu bar app.** The third tab of the demo shows the
   screenshot from hub `docs/assets/macos-menu-bar.webp`
   (hub `README.md:91-112`), cropped to the app window. The capture shows
   hub `v0.9.0` and "1 warning". Replace it when a newer capture exists.
8. **Name.** "Ohya Cloud" follows hub `docs/reference.md:38`. The name in
   the footer follows `LICENSE` and `BRAND.md` of the hub.

## Brand assets

The files in `assets/brand/` are copyright Niko, all rights reserved. The
MIT License does not apply to them. Read `assets/brand/LICENSE`.

The owner of the copyright permits the use of the files on this site.
Another person needs written permission to copy, modify, distribute, or
use them. Keep the `LICENSE` file in the directory. The rules for the
logo and the icons are in `BRAND.md` of the hub repository.

`social-preview.png` lists all five agents and has no dash. It comes from
a copy of hub `scripts/brand-logo.py` with a new subtitle line, rendered
in Chromium because `rsvg-convert` was not installed. Apply the same line
to the hub script so that the hub and the site match. See the
[design review](notes/design-review.md#last-mile-polish-2026-12-18).

## Verification of 2026-12-17

The checks ran in Chromium without a display, after the redesign of the
hero, the fonts, and the section "Install".

- Widths from 320 px to 2560 px, in the light theme: no horizontal
  overflow. The dark theme was checked by eye at 1440 px.
- The three tab boxes: a tab selects its pane and sets the text of the
  copy button.
- One copy button, with a real click: the message of the live region.
  The 3 copy buttons use the same code.
- Each link to a part of the page has a target. No `id` is used twice.

Not tested again after the redesign: the keyboard, and the page with
scripts off. The rules in `noscript` use the same classes as before.

Not tested: Firefox, Safari, a phone, a screen reader, and the preview of
a link on a social network.
