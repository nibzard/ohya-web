# Learnings

## 2026-12-17

- Chrome in this machine needs `--no-sandbox` to start. Use
  `agent-browser --args "--no-sandbox" open <url>`.
- The page sets `scroll-behavior: smooth`. Set it to `auto` with `eval`
  before you scroll for a screenshot. Otherwise the screenshot catches the
  page in the middle of the scroll.
- To find markup without styles, list each class in `index.html` and
  search for it in `styles.css`. Antigravity rewrote the markup but ran
  out of credits before it wrote about 60 rules.
- The waitlist has no backend yet. The form reads `data-waitlist-endpoint`
  and does not report success while the value is empty.

## Design review, 2026-12-17

- At 390 pixels wide, the installer precedes the sample answer. The header hides the section links. See the [review](notes/design-review.md).

## After the redesign, 2026-12-17

- The mobile menu and example now precede setup. With details closed,
  the page is 36% shorter at 390 pixels wide.
- The Cloud section links to GitHub. This replaces the earlier waitlist form.

## Cloud signup, 2026-12-17

- Installation is the primary action. Pair it with the demo. Show the waitlist inside Cloud details.
- Run `python3 server.py` to test signups. Static previews cannot save them.

## Motion review, 2026-12-17

- The [Query comparison](notes/design-review.md#motion-review-2026-12-17) suggests highlighting the sources in the hero example. Tabs already have a short transition.

## Motion checks, 2026-12-17

- Use `agent-browser set media light reduced-motion` to test the static
  example. Restore motion with `agent-browser set media light`.
- Check the platform label at 961 pixels when changing font metrics.
  See the [review](notes/design-review.md#motion-implementation-2026-12-17).

## Recording, 2026-12-17

- Use `python3 server.py` for the [Shopfront demo](notes/design-review.md#shopfront-handoff-2026-12-17).
  Confirm that the first chapter click seeks before testing later clicks.

## Devices and Cloud, 2026-12-17

- Keep the form visible in the comparison. The navigation and footer link
  directly to the Cloud column. See the [checks](notes/design-review.md#devices-and-cloud-2026-12-17).

## Cloudflare deployment, 2026-12-18

- The site runs as the `ohya-web` Worker with static assets. Run
  `npx wrangler deploy` from the repository root.
- `worker/index.js` stores waitlist signups in the `ohya-waitlist` D1
  database. Apply new files in `migrations/` with
  `npx wrangler d1 migrations apply ohya-waitlist --remote`.
- `.assetsignore` keeps everything except `index.html`, `app.js`,
  `motion.js`, `styles.css`, and `assets/` out of the public files.
- Static assets ignore `Range` headers. The Worker serves `.mp4` files
  itself so that Safari can play and seek the video.
- Read signups with
  `npx wrangler d1 execute ohya-waitlist --remote --command "SELECT * FROM waitlist"`.
- 2026-12-18: `ohya.cloud` is a Cloudflare zone. Porkbun is the registrar.
  The name servers are `adel.ns.cloudflare.com` and
  `bill.ns.cloudflare.com`. The Worker serves `ohya.cloud` and
  redirects `www.ohya.cloud`. Custom domains turn off `workers.dev`.
- `cf zone activate -z ohya.cloud` reruns the activation check after a
  name server change. Check the registry with
  `dig +norec NS ohya.cloud @ns01.trs-dns.com`.
- A new deploy can take about a minute to replace cached HTML.
- `wrangler deploy` prints "Read N files" before it applies
  `.assetsignore`, so N includes `.git`. After a deploy, check with
  `curl` that `/learnings.md`, `/server.py`, and `/.git/config` return
  404.
- The GitHub repository is public. Before a push, search the outgoing
  commits for private hostnames and paths, such as the tailnet name.

## Resend waitlist, 2026-12-18

- Resend sends from `ohya.cloud` in `eu-west-1`. The CLI is
  `~/.resend/bin/resend`. New shells get it on `PATH` from `.bashrc`.
- The Worker uses the Resend API key "ohya-web worker" (full access,
  because contacts need it). It is the secret `RESEND_API_KEY`.
- New signups join the segment "Ohya Cloud waitlist"
  (`65927714-70ab-475b-91d4-17cc45206745`). Resend contacts are global.
  Check membership with `resend contacts segments <email>`.
- Test with `delivered@resend.dev`. Then delete the contact and the D1 row.
- Resend calls run in `ctx.waitUntil`. Failures appear in the Worker logs
  (`npx wrangler tail`), not in the signup response.
- Cloudflare DNS has `_dmarc.ohya.cloud TXT "v=DMARC1; p=none;"`. Resend
  signs with DKIM for `ohya.cloud`, so mail passes DMARC alignment.
- The confirmation email lives in `CONFIRMATION` in `worker/index.js`,
  as plain text and HTML. It has no em dashes on purpose.
- Resend keeps the `waitlist/<email>` idempotency key for 24 hours and
  replays the first email for that address. To test copy changes, use a
  new label each time, for example `delivered+copy2@resend.dev`.
- A Resend broadcast must include an unsubscribe link. The confirmation
  email promises one in the launch email.

## Signature visual, 2026-12-18

- The contact sheet of 16 live canvas sketches lives outside the repo in
  `~/ohya-design/signature/`. `.assetsignore` does not exclude new
  folders, so files in the repo can go live on deploy.
- Tailscale serves it on port 8470 of this machine. Run
  `tailscale serve status` for the URL.
  It proxies `python3 -m http.server 8471 --bind 127.0.0.1`.
- `tailscale serve` needs `sudo` on this machine. Other entries serve
  folder paths, and any config change then requires root.
- Open one sketch at full size with `?open=04`. Use `?theme=light` for
  the light theme.

## Last-mile review, 2026-12-18

- Another process can drive the default `agent-browser` session. Use
  `agent-browser --session <name>` so that the page does not change
  under you.
- Closed `details` content is not in `innerText`. Open each `details`
  element and wait about 1 s for the open transition. Then scan the
  copy for dashes or banned words.
- To test CSS without editing files, add a `style` element with `eval`.
  Toggle its `disabled` property for before and after screenshots.
- 2026-12-18: The motion system is merged into `main`. `server.py` serves only allowlisted files, and the
  comment in `.assetsignore` lists the published files. Add each new
  top-level script, such as `motion.js`, to both.
- Preview a branch with `server.application` on port 8174. Tailscale
  port 8470 proxies it. The contact sheet is no longer served.
- The motion branch and the last-mile polish both added a band after
  the agent logos. The merge kept the polish copy ("When ohya helps")
  and put Beam under the three cases with no heading or lede, because
  the owner asked for fewer words. Before you add a section, check
  `notes/design-review.md` for the owner's copy rules.
- A figure that exists only for a canvas must hide when `html.motion`
  is absent. Otherwise the page without a script shows an empty box.
- The user wants to keep the interactive network map in `#devices`
  ("Illustrated handoff"). It shows the idea in concrete terms. Braid is
  more attractive but abstract, and two adjacent figures said the same
  thing. The fix merges them: the Braid sketch draws the map routes.
  Each device sends a bundle of fibers, and the bundles twist into one
  rope at the hub. The sketch reads `aria-pressed` and `data-source`
  from the map buttons. The no-JS page keeps the SVG routes.
- Give each figure one job on the page. Recall shows an answer from
  memory. Beam shows the handoff story. Core plane shows the write and
  read cycle. The map shows the topology. Foam and the gate decorate.

## Last-mile polish, 2026-12-18

- A worktree session refuses `agent-browser eval "<js>"` as a shell
  string. Write the script to a file and run
  `agent-browser eval -b "$(base64 -w0 FILE)"`.
- `python3 -m http.server` lets Chromium cache `styles.css`. For repeated
  checks, serve the folder with a handler that sends
  `Cache-Control: no-store`.
- `agent-browser open` with only a new `#hash` does not reload the page.
  Use `agent-browser reload`.
- `rsvg-convert` is not installed. Chromium renders the brand SVGs at
  their size with `agent-browser --allow-file-access`. This machine has
  no Helvetica, so the text falls back to a Liberation or Nimbus face.
- A worktree session cannot run git in the main checkout. The guard
  refuses `git -C ~/ohya-web` and scripts it cannot check. To merge,
  leave the worktree with **ExitWorktree** and `keep`.
- Other sessions leave notes in the main checkout's `learnings.md`
  without a commit. Run `git status` there before a merge, and keep
  those lines.
- Beam on a phone had about 200 px of empty space between the cards. A
  fixed aspect ratio pinned the cards to the edges, and particles cross
  the gap for only about 2.5 s of the 11 s loop. Now the sketch stacks the
  cards only when they do not fit side by side, sets its own height, and
  draws the ohya hub in the gap. Do not size a canvas by aspect ratio
  when its content has a fixed height.
- The phone menu was the word "Menu" next to the logo, and the open list
  blended into the hero. Now the button is a 36 px square at the far
  right, like the theme button. It stays second in the DOM, so the open
  links follow it in tab order, and CSS `order` moves it. The open menu
  is a sheet with numbered rows and a scrim. The script toggles
  `.menu-open` on the header and `.menu-lock` on the root. Escape closes
  it from anywhere. The desktop nav has `gap: 14px`, so reset the gap in
  the sheet. The preview server on port 8174 now runs from `main`.
- Below 960 px, the theme switch is a Light and Dark pair at the bottom
  of the menu sheet, and the header theme button hides. The links and
  the switch share the wrapper `#site-menu`, which uses
  `display: contents` on wide screens. Put its base rules before the
  narrow-screen media query, or they override the phone rules. A click
  inside the sheet closes the menu only when it hits a link.
