# nishad10 — personal site

My personal website: a short intro, projects, experience, homelab notes, a blog and a social card.

**Live: [nishad10.vercel.app](https://nishad10.vercel.app)**

Built with [Next.js](https://nextjs.org) (App Router) and TypeScript. Every page is static, so it deploys on Vercel's free tier with no configuration.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Needs Node.js 20 or newer.

## Where things live

| To change | Edit |
| --- | --- |
| Name, intro, social links | `content/site.ts` |
| Photo | replace `public/profile.jpg` (square, 460px or larger) |
| Projects: rows, write-ups, live links | `content/projects.ts` (each project gets a row on `/projects` and its own page at `/projects/<slug>`) |
| Work history and education | `content/experience.ts` |
| Technologies and their badges | `content/tech.ts` (add or remove a line; `icon` is a [Simple Icons](https://simpleicons.org) slug, leave it out for a letter badge) |
| Homelab page text | `content/homelab.ts` |
| Homelab diagrams | `src/components/Diagrams.tsx` |
| Blog posts | one Markdown file per post in `content/blog/` |
| Project playgrounds | `src/components/playgrounds/` |
| Star background, black hole | `src/components/Starfield.tsx`, `src/components/BlackHole.tsx` |
| Colours, spacing, animation | `src/app/globals.css` |

### Add a blog post

Create `content/blog/my-post.md`:

```md
---
title: "My post"
date: "2027-01-15"
summary: "One or two sentences for the list page."
tags: ["Tag"]
---

Write the post in Markdown here.
```

Optional front matter: `originalUrl` (shows an "originally published" link), `cover` (image at the top), `project` (slug from `content/projects.ts`; links the post and the project to each other).

The original 2020 text of both posts is kept in `content/blog/original/`; files in that folder are not published.

### Playground data

Two project pages run the real code in the browser, using data files in `public/data/`:

- `airports.json` and its numbered pieces: the airport list from the closestAirport repo ([OpenFlights](https://openflights.org/data.php) data, Open Database License). The search itself is `src/lib/airports.ts`, a port of the C++.
- `debates-index.json` and its numbered pieces: word counts for the 30 debate transcripts in the searchEngine repo. The stemmer and scoring are `src/lib/search.ts`, a port of the Python.

To rebuild both from fresh checkouts of the two repos:

```bash
node scripts/build-data.mts path/to/closestAirport path/to/searchEngine
```

`scripts/verify-airports.mts` and `scripts/verify-search.mts` are the checks that were used to compare the ports with the original programs. The prologParentAI demo runs the project's own Prolog in the browser (Tau Prolog), and `node scripts/verify-prolog.mts` checks its question order against a run of the original program.

The other two demos are labelled as what they are: the new-tab simulator tries Reddit live and falls back to a mock, and the face recognition walkthrough is a mock with drawn faces.

### Page views

Two things count page views, and neither sets a cookie.

**Vercel Web Analytics** (the `<Analytics />` line in `src/app/layout.tsx`) shows views per page in the Vercel dashboard. It is free on the Hobby plan, but only keeps about a month of history.

**The site's own visit log** keeps history for good. The code is in `src/lib/visits.ts`:

- `src/components/VisitBeacon.tsx` sends one request per page view to `/api/visit`.
- Each visit records the time, the page, the referring site's host name, the country (from Vercel), the device class (desktop, mobile or tablet) and a visitor hash that changes every day. It never stores IP addresses or full user agents. Bots are skipped, and so are browsers that send Do Not Track or Global Privacy Control.
- Visits are buffered in the Vercel Runtime Cache and written to a private Vercel Blob store about once an hour (and by a daily cron job, see `vercel.json`): the raw lines go to `log/YYYY/MM/*.ndjson`, and daily totals go to `agg/YYYY-MM.json`. Nothing is ever deleted.
- `/stats` is a private page showing totals per page and per post over time. It asks for a key, which is the `STATS_KEY` environment variable on Vercel. The key is not in this repository.
- Blog posts show an "N views" count from the same log.

It needs two things on Vercel: a Blob store connected to the project (this provides `BLOB_READ_WRITE_TOKEN`) and a `STATS_KEY` environment variable of at least 16 characters. Without the store, the site still works and simply does not keep visits.

To try it locally: `VISIT_LOG_DIR=/tmp/visits STATS_KEY=<any 16+ characters> npm run start`.

### Images

Images live in `public/`. If `public/profile.jpg` or a blog image is missing, the site falls back to the original remote copy (the GitHub avatar, the DEV image) so the build never breaks.

## Libraries

- `next`, `react`, `react-dom`: framework and UI
- `geist`: the Geist Sans and Geist Mono fonts, self-hosted
- `gray-matter`: reads the front matter of blog posts
- `marked`: turns Markdown into HTML
- `@vercel/analytics`: page-view counts in the Vercel dashboard
- `@vercel/blob`: the private store the site's own visit log is written to
- `@vercel/functions`: the runtime cache that buffers visits between writes
- `simple-icons`: brand icons for the technology badges (only the icons used end up in the page)

Styling is plain CSS and the illustrations and diagrams are hand-written SVG, and the star background is a small canvas script, so there is no UI kit, CSS framework or animation library to keep up to date.

## History

Earlier versions of this site lived in two repos: `personal` (2021, Create React App, React 17, MUI, react-router) and `portfolio` (2020 to 2021, React 17, Material UI). The content of both is folded in here; see `content/portfolio/README.md` for what came from each.
