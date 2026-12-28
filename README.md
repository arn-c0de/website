# website

Project console for [github.com/arn-c0de](https://github.com/arn-c0de) — a single-page app with
tabs for an overview, projects, stack, about and secure contact. The overview is the landing tab:
an introduction, a swipeable gallery of featured repositories and a tile per section, each linking
into the tab it summarises.
Live at **https://arn-c0de.de/**. Repository data comes from the GitHub API at
runtime; a committed snapshot keeps the site working when the API is rate-limited or unreachable.

## Stack

Next.js 16 with the App Router, statically exported (`output: 'export'`) to plain files. No CSS
framework, no icon package, no analytics. Fonts are bundled from `@fontsource`; the
automatic data connections are to `api.github.com` and the QLink map directory on `raw.githubusercontent.com` — a YouTube video in
the timeline only loads after the visitor presses play.

## Changing what the site shows

Everything editorial lives in **`projects.config.ts`**. Commit a change there and the deploy
workflow publishes it.

Where everything lives and step-by-step recipes (timeline posts, videos, private projects, new
pages, project pages filled from the repos' own roadmap and changelog files) are in
**[AGENT-GUIDE.md](AGENT-GUIDE.md)**.

To keep the content current, run `npm run content:audit`. It lists what is broken, out of date or
missing. **[CONTENT.md](CONTENT.md)** is the playbook for working through that list, for a person or an
agent alike. "Currently building" on the overview and the About list both read from
`now.config.ts`.

```ts
featured: ['Crawllama', 'GPG-Meister', …]   // shown first, in this exact order
hidden: ['arn-c0de']                        // never appears
showForks: false                            // forks are hidden unless true
showAllByDefault: false                     // false → rest sits behind "show all"
```

Per-repo text is overridden by name — useful when a GitHub description reads poorly or is missing:

```ts
overrides: {
  'ESP-SATDUMP': {
    title: 'SatDump',                       // replaces the repo name
    description: 'ESP32 satellite …',       // replaces the GitHub blurb
    category: 'Embedded',                   // skips category inference
    topics: ['esp32', 'sdr'],               // replaces the topic list
    links: [{ label: 'Docs', href: '…' }],  // extra buttons in the detail panel
    hidden: true,                           // same as listing it in `hidden`
    show: true,                             // keeps a fork on the page anyway
  },
}
```

`show` is the exception to the filters, not to `hidden`: it keeps a fork listed while
`showForks` is false.

Categories are inferred from topics and language via the `categories` array — first match wins,
`fallbackCategory` catches the rest. The Stack tab needs no maintenance at all: it counts
languages, domains and topics from whatever the API returns.

## English and German

The whole interface comes in both languages. A visitor whose browser asks for German gets German
on the first visit; the DE/EN button switches and remembers the choice. Repository names,
descriptions and readmes come from GitHub and stay as written, and the request email draft stays
English because it is addressed to me.

Components write their text in English and pass it through `t()` from `lib/i18n.tsx`; the English
string is the key into the German table in `lib/i18n-de.ts`. Whole paragraphs use a short
upper-case key in `LONG` instead, with both languages side by side. A missing entry falls back to
English rather than showing a key, and `test/i18n.test.ts` fails the build if any `t('…')` in
`components/` has no German entry or a translation drops a `{placeholder}`.

## Moving between tabs

The tab bar is a segmented control: every section carries its own mark, and one
tinted pill travels to whatever you press — measured from the DOM in `AppShell.tsx`, because tab
widths depend on the font. Under 640px only the tab you are on keeps its label; the others are
marks, which is also what keeps the row from overflowing on a phone. A tap on a touch device gets
a 7ms buzz through `navigator.vibrate`, and pressing the tab you are already on scrolls back to
the top.

The switch itself is a **view transition**: the outgoing pane falls back and blurs out while the
next one comes forward. The browser snapshots the page as it is painted, so the old tab is never
rendered a second time and none of its scroll-revealed pieces have to be re-shown. Three details
that are easy to break:

- Only `.pane` and the pill are named (`view-transition-name`), and only while `data-vt="tab"` is
  on the root. Everything else swaps instantly — cross-fading it would mean animating a snapshot
  of the whole scrollable page, which squashes the header when a short tab follows a long one.
- The pill is named as well, because during a transition the rest of the bar is a still image,
  and a CSS transition inside a still image does not move. It is translucent so the label
  underneath stays readable as it passes over.
- The pane keeps its CSS entrance for browsers without the API, and `apply()` in `AppShell.tsx`
  calls `.finish()` on it instead of the CSS switching it off — an animation that goes from `none`
  back to something starts over, and the pane would replay its entrance the moment the transition
  ends.

`prefers-reduced-motion` or no `startViewTransition` and the state simply changes; the CSS
entrance in `app/styles/` carries it. The theme wipe uses the same API and marks itself with
`data-vt="theme"`, which is what its `::view-transition-old(root)` rules are scoped to.

## The timeline tab

A blog-style timeline of what is planned, what is in progress and what is done, kept in
**`timeline.config.ts`**. The tab sorts by status (planned, in progress, done) and then newest
first, so entries can be added anywhere in the file.

```ts
{
  id: 'zombieescape',                       // unique; also the #tl-… anchor
  status: 'done',                           // 'planned' | 'now' | 'done'
  date: '2026-07-18',                       // 'YYYY-MM' or 'YYYY-MM-DD'; planned may use `when`
  title: { en: 'ZombieEscape preview', de: 'ZombieEscape-Vorschau' },
  text:  { en: '…', de: '…' },              // a plain string works for both languages
  layout: 'image-left',
  images: [{ src: '/timeline/zombieescape.webp', alt: { en: '…', de: '…' }, fit: 'cover' }],
  tags: ['android'],
  project: 'ZombieEscape-Preview',          // adds "Open project", opens its panel
  help: { areas: [{ en: 'Sound design', de: 'Sound-Design' }], href: 'https://…' }, // "Help wanted" box
}
```

Layouts: `text`, `image-left`, `image-right`, `images-sides` (picture, text, picture — two
images), `image-center` (text, picture, then the `aside` text), `gallery` (text above two to
four pictures) and `compare` (text above a before/after slider: the first picture is "before", the
second "after"; their captions replace those labels). On a phone every layout stacks picture-first. Pictures go in `public/timeline/`,
ideally WebP around 1200px wide; `fit: 'contain'` keeps logos and artwork uncropped. Clicking a
picture opens it full size.

### Videos

Videos go in the same `media` list as pictures and take the same places in every layout:

```ts
media: [
  // Any YouTube link works — watch URL, youtu.be, Shorts, with or without ?t=90
  { youtube: 'https://youtu.be/VIDEO_ID', title: { en: 'QLink on Quest 3', de: 'QLink auf der Quest 3' } },
  // A file from public/timeline/, MP4 or WebM; loop: true makes it a silent preview clip
  { video: '/timeline/clip.webm', title: 'Walkthrough', poster: '/timeline/clip.webp' },
]
```

A YouTube video is a button until it is pressed: the page makes no request to YouTube before that,
not even for a thumbnail (add a `poster` from `public/` to show a still). Pressing play loads the
privacy-enhanced `youtube-nocookie.com` player in place, and *Watch on YouTube* opens it there. The
content security policy allows exactly that one frame source and nothing else.

### Videos from the channel

The channel's uploads join the timeline by themselves. Before every build the deploy workflow runs
`scripts/fetch-videos.mjs`, which reads the public feed of the channel set in `youtube.handle`
(no API key), keeps the title, date and a one-or-two-sentence summary of each description — links,
hashtags, chapter lists and "subscribe" lines are dropped — and copies the thumbnails to
`public/timeline/youtube/`. The result is `data/videos.json`. A video whose title names a
repository gets that project's *Open project* button. The workflow also runs once a day, so a new
upload appears without a push.

```ts
export const youtube = {
  handle: '@arn-c0de',
  max: 12,                 // the feed holds the latest 15
  includeShorts: true,
  hidden: ['VIDEO_ID'],    // leave one out
  overrides: { VIDEO_ID: { text: { en: '…', de: '…' }, project: 'QLink-preview', status: 'now' } },
}
```

The fetch never fails the build; without YouTube the committed `data/videos.json` is used as it
is. That file is kept current by the daily video workflow (`.github/workflows/videos.yml`), which runs the same script and
commits the list. The feed only names the latest 15 uploads, so the script merges: what the feed
has is taken fresh, older videos stay as stored. A video deleted on YouTube therefore stays until
its id is put in `hidden`. A video also placed by hand in the timeline is not shown twice.

### Feed

The timeline is also an Atom feed: `/feed.xml` in English and `/feed.de.xml` in German, written at
build time by `lib/feed.ts`. Each entry carries its summary and, as `content`, the whole post (summary, picture, write-up) for
readers that show it. Only dated entries that are done or in progress go in — planned
ones are not news yet — and the feed is dated by its newest entry rather than the build, so the
daily rebuild does not look like an update to every reader. The timeline tab links the feed for
the current language, and `lib/rootLayout.tsx` announces both so readers find them from the address.
QLink has a feed of its own with only its entries, `/qlink/feed.xml` and `/de/qlink/feed.xml`
(`QLINK_FEED` in `lib/feed.ts`), linked and announced on the QLink page.

A tag on at least two posts gets a page, `/timeline/tag/<tag>/`, listing those posts newest first
with the other tags below (`tagPages()` in `lib/timeline.ts`, `components/TimelineTagPage.tsx`).
Those tags link to their page wherever a post shows them; a tag on one post stays plain text.
The timeline tab lists the most used ones under its filters, and the search (⌘K) finds them
by name. Each tag page carries `CollectionPage` structured data with its posts, and has a feed
of its own at `/timeline/tag/<tag>/feed.xml` (`tagFeed()` in `lib/feed.ts`).

The timeline tab's filters (project, year, status) are kept in the address next to
`?tab=timeline`, e.g. `?tab=timeline&project=QLink-preview&status=done`, so a filtered view can
be shared (`lib/timelineFilters.ts`).

A post's page ends with up to three related posts (`relatedEntries()` in `lib/timeline.ts`): the
same project counts two, each shared tag one, and the older/newer neighbours are left out since
they are linked right below.

Posts that continue one another form a series (`series` in `timeline.config.ts`): each post's
page says which part it is and links the others in order (`seriesOf()` in `lib/timeline.ts`). A series
with two or more posts has a page, `/timeline/series/<key>/`, with a feed of its own beside it
(`seriesPages()`, `seriesFeed()`). In the
timeline tab a card names its series, and the series filter (`&series=<key>` in the address) shows
only its posts.

A year with three or more posts gets a review at `/review/<year>/`: figures, posts per month,
the projects and topics of the year and every post in order, all counted at build time
(`lib/review.ts`, `components/YearReviewPage.tsx`). The timeline tab links the newest one. Each
review has a link-preview card of its own, drawn at deploy with the post cards.

Timeline pictures are served in the size the slot needs: the deploy writes 480 and 800 px copies
(`scripts/generate-image-variants.mjs`) and `lib/images.ts` lists them in `srcset`. The same
script makes a 16 px stand-in per picture, shown blurred in the frame until the picture fades in;
pointing at a picture swaps in the original at full resolution. Post and
project pages have a print stylesheet, and `prefers-contrast: more` strengthens edges and
secondary text (`app/styles/22-print-contrast.css`).

Unfiltered, the tab starts with the newest fifteen done entries and a button for the rest; a
filter, or a link to an older entry (`#tl-<id>`), shows them all (`DONE_FIRST` in
`components/TimelinePane.tsx`, `lib/timelineTarget.ts`). Post, tag, review and project pages carry
`BreadcrumbList` structured data: overview, tab, page (`lib/breadcrumbs.ts`).

Posts newer than the visitor's last visit carry a "New" badge on the overview and in the
timeline. The last visit is kept in the browser only (`lib/useLastVisit.ts`); a first visit marks
nothing.

`test/timeline.test.ts` checks the file on every build: unique ids, valid dates and layouts, both
languages filled in, every picture, video and poster present in `public/`, every YouTube link
recognisable, and that each layout gets what it needs.

## The stack tab

Four readings of the same repository list, none of them hand-written:

- a **ring** of the language split, with the bar list beside it — hovering either side highlights
  the other, and picking a language opens the projects tab filtered to it,
- an **activity chart**: how many projects sat between their first commit and their last push in
  each month (area), and how many started in it (bars),
- a **project timeline**: one lane per repository from creation to last push, coloured by
  language; a lane opens that project,
- the domain grid and the topic cloud, where a topic searches the projects tab for it.

The aggregation lives in `lib/stats.ts` and the drawing in `components/Charts.tsx` — plain inline
SVG, no charting library, no canvas. Two things to know before editing them:

- Colour comes from CSS custom properties in `app/styles/`, not from the markup, so the charts
  follow the theme. Only the per-language hues are computed, by the same `languageHue()` the
  language dots use.
- Dynamic state travels on `data-*` attributes rather than in `className`. The scroll-reveal
  observer writes `is-in` straight onto the DOM node; a `className` React re-rendered on hover
  would take that class with it and the element would drop back to `opacity: 0`.

Nothing in `lib/stats.ts` reads the clock or the locale — months are bucketed in UTC with a fixed
label table — so the prerendered HTML and the first client render agree exactly.

### Refreshing the offline snapshot

`data/repos.json` is the fallback shown when the API is unavailable.
`.github/workflows/refresh-snapshot.yml` refetches it every Sunday and commits only when something
changed, then starts the deploy itself — a push made with the workflow's own token does not trigger
other workflows. Run it by hand from the Actions tab, or regenerate it locally:

```bash
curl -s "https://api.github.com/users/arn-c0de/repos?per_page=100&sort=updated" \
  | jq '[.[] | {name, full_name, description, html_url, homepage, language,
                stargazers_count, forks_count, topics, fork, archived,
                pushed_at, created_at, license: .license.spdx_id}]' \
  > data/repos.json
```

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm test           # node --test over the pure logic in lib/
npm run content:audit  # stale, broken or missing content — see CONTENT.md
npm run build      # static output in out/
npm run preview    # build without the sub-path and serve it at localhost root
```

### Tests

`npm test` runs `node --test` over `test/` — no framework and no dev dependency. It covers the
parts that are pure functions and easy to get subtly wrong: the visibility and override rules in
`lib/github.ts`, the month bucketing and spans in `lib/stats.ts`, the mail builder in
`lib/request.ts`, and `lib/format.ts`. Components are not tested; the value would be small next to
the machinery a DOM runner needs.

The config assertions restate the *rule* rather than naming repositories, so editing `featured`,
`hidden` or an override never breaks a test — only changing what the rule means does.

`scripts/test-hooks.mjs` is what lets the tests import app files unchanged: it resolves the `@/…`
alias, fills in the extension a TypeScript import leaves off, and supplies the `with { type: 'json' }`
attribute Node wants and the bundler does not. Node runs the `.ts` files directly by stripping the
types, which is why the workflow is pinned to Node 24.

### The social preview

`public/og.png` is the card a link to the site unfurls into, written by `node scripts/generate-og.mjs`
and committed. Edit the script and rerun it to change the wording; `lib/rootLayout.tsx` points at the
file by absolute URL. The script screenshots a small HTML card with `playwright-core`, so the card
uses the site's own fonts and dark palette; it needs a Chromium, either from
`npx playwright install chromium` or named in `CHROMIUM_PATH`. It is a plain file in `public/` rather than an `app/opengraph-image.tsx`
metadata route on purpose — that route exports as an *extensionless* file, which GitHub Pages
serves as `application/octet-stream`, and every unfurler refuses it.

There is no service worker and nothing is cached offline. `public/sw.js` is only a tombstone that
clears the caches of the worker this site used to register and then unregisters itself; it can go
once no visitor can still be carrying that worker.

### The base path

This is a *project* repo, so Pages serves it from `/website/` rather than a domain root.
`next.config.mjs` sets `basePath` accordingly, and `lib/basePath.ts` exposes `asset()` for the
handful of raw URL strings Next does not rewrite itself (manifest, icons, the
`.asc` download). Change it in one place when the hosting changes:

```bash
PAGES_BASE_PATH=""             # custom domain, or the arn-c0de.github.io user-site repo
PAGES_BASE_PATH="/other-name"  # a differently named project repo
```

Add a `public/CNAME` file containing the hostname if you point a custom domain here, and set
`PAGES_BASE_PATH=""` in the workflow at the same time.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`: typecheck → tests → fetch the channel
videos → build → publish `out/` to GitHub Pages; it also runs once a day. The workflow builds with
`PAGES_BASE_PATH=""` for the custom domain, so every absolute URL — sitemap, robots, Open Graph,
structured data — names `https://arn-c0de.de/` (`SITE_URL` in `lib/basePath.ts` switches to
`arn-c0de.github.io` only when a base path is set).

**Settings → Pages → Source must stay on "GitHub Actions".** If it is ever switched to "Deploy
from a branch", GitHub's legacy Jekyll builder takes over, publishes the repository root instead
of the exported `out/` directory, and the site turns into a rendered copy of this README. That is
the failure mode to recognise: a page titled `website` showing this text. Fixing it means
setting the source back to GitHub Actions and re-running the workflow — the API equivalent is:

```bash
gh api -X DELETE repos/arn-c0de/website/pages
gh api -X POST   repos/arn-c0de/website/pages -f build_type=workflow
gh workflow run deploy.yml --ref main
```

The repository must be public for Pages to publish on a free account.

## The project panel

Opening a project slides a panel over whatever you were looking at, so the grid, the gallery and
the timeline all keep their place. Inside it: `[` and `]` — or the two chevrons in its header —
step to the previous and next repository without going back to the list first, and *Copy link*
hands over the current URL, which already carries `?p=<Name>`.

Stepping follows the order the site holds the repositories in (the API's `sort=updated`), not the
order of whichever filtered view you came from; the buttons disable at the ends.

## The request modal

Visitors pick what their message is about — a request type, one or more topic areas, any projects
they added via *Ask about this* in a project panel — and get a finished email they only have to
send. It opens from the *Request* button in the top bar, from a project panel, or from the command
palette, and shows the live draft next to the form.

The form reads top to bottom: the request type as six cards, the message, name and email side by
side, the timeframe as chips, and the optional areas and projects folded away. Types and
timeframes are real radio inputs under their cards, so keyboard and screen-reader behaviour comes
from the browser. The footer ticks off the three required fields as they are filled, and the send
button stays disabled until all three are there; an email address that does not look complete is
flagged under its field. On a phone the dialog becomes a full-height sheet and the preview opens
behind a button instead of following a long form.

Areas and projects are both picked through `components/SearchPicker.tsx` — one search box over a
scrollable multi-select list, with chosen entries pinned to the top so a search can never hide a
selection. Projects match on name, description, language, category and topics, so "esp32" or
"rag" finds them without knowing the repository name. There is no backend: the draft is built in the browser and handed to their own mail client
through a `mailto:` link, with *Copy draft* as the fallback when no client is configured.

The wording is deliberately neutral. There is no budget field, no rates and no "commissioned work"
framing, because no business is registered — every kind of inquiry is possible, none of it is
advertised as a paid service. Keep that in mind when editing the copy — the *Legal notice* in the
footer (`IMPRINT_1`/`IMPRINT_2` in `lib/i18n-de.ts`) states that the site is private and
non-commercial and therefore carries no imprint, and the copy has to stay true to that.

Everything configurable lives in `lib/request.ts`:

```ts
INQUIRY_EMAIL   // where requests go — kept separate from the secure-contact address
INQUIRY_TYPES   // the request-type chips
SERVICE_AREAS   // the searchable topic list (title + keywords the search matches on)
TIMELINES       // timeframe options
MAILTO_LIMIT    // above this the UI steers people to Copy draft instead
```

`buildBody()` in the same file is the email template. Request state lives in the URL
(`?request=1&for=Crawllama,GPG-Meister`), so a prepared request is a shareable link. The older
`?tab=request` form of that link still opens the modal.

## Contact and keys

`public/arn-c0de.asc` is the PGP public key rendered on the contact tab. Its fingerprint is
`93A7 8377 0EEA FFA4 3B24  22F1 A0F9 A2E7 0D64 2ADC`. If the key is ever rotated, replace that
file and update the matching constants in `components/ContactPane.tsx` and `lib/pgpKey.ts`.

### security.txt

`/.well-known/security.txt` ([RFC 9116](https://www.rfc-editor.org/rfc/rfc9116)) names the contact
address and the PGP key for reporting a vulnerability. It is a route in `app/.well-known/`, so its
`Expires` is set at build time to 180 days ahead and the daily deploy keeps it current. The deploy
uploads with `include-hidden-files: true`; without it the `.well-known` directory would be left out
of the Pages artifact.

## Privacy

No cookies, no tracking, no analytics, no external fonts. Repository data and readmes come from
`api.github.com`; the QLink page additionally reads its public map catalog and images from `raw.githubusercontent.com`. The chosen
theme and language are stored locally in the browser and are removed with site data.

A content security policy in `lib/rootLayout.tsx` makes the browser enforce that rather than take the
claim on trust: `connect-src` allows this origin, `api.github.com` and only QLink's public map directory on the GitHub content CDN; `img-src` allows
nothing but this origin, `data:` and where GitHub serves readme images from. `media-src` is this
origin only, and `frame-src` allows only `youtube-nocookie.com`, which the timeline embeds after a
click on play. Two limits worth
knowing, both from it being a `<meta>` tag — GitHub Pages cannot send headers: `frame-ancestors`
is header-only and therefore absent, and without a nonce `script-src` has to allow inline, because
Next's hydration payload and the theme bootstrap are both inline scripts. If a readme image ever
appears broken after pressing *Load images*, that policy is the first thing to check.

Mermaid diagrams in a readme are drawn in the browser (`components/ReadmeHtml.tsx`): GitHub's API
only sends their source. The library is served from this origin and loads once a diagram is in view.

Readme HTML is passed through a sanitising step in `lib/readmeHtml.ts` that strips
scripts, event handlers and `javascript:` URLs, rewrites relative paths to `raw.githubusercontent`,
and **parks every image URL in `data-src`** so badges and screenshots hosted by GitHub are only
requested after the visitor presses *Load images*. The expandable privacy note in the footer
states all of this to the visitor.
