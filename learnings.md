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
