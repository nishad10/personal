# nishad10 — personal site

My personal website: a short intro, projects, experience, homelab notes, a blog and a social card.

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

If you edit an old post, add `edited: "Dec 2026"` (and optionally `editNote: "what changed"`) to show a note under the title. The unedited 2020 text of both posts is kept in `content/blog/original/`; files in that folder are not published.

### Playground data

Two project pages run the real code in the browser, using data files in `public/data/`:

- `airports.json` and its numbered pieces: the airport list from the closestAirport repo ([OpenFlights](https://openflights.org/data.php) data, Open Database License). The search itself is `src/lib/airports.ts`, a port of the C++.
- `debates-index.json` and its numbered pieces: word counts for the 30 debate transcripts in the searchEngine repo. The stemmer and scoring are `src/lib/search.ts`, a port of the Python.

To rebuild both from fresh checkouts of the two repos:

```bash
node scripts/build-data.mts path/to/closestAirport path/to/searchEngine
```

`scripts/verify-airports.mts` and `scripts/verify-search.mts` are the checks that were used to compare the ports with the original programs.

The other two demos are labelled as what they are: the new-tab simulator tries Reddit live and falls back to a mock, and the face recognition walkthrough is a mock with drawn faces.

### Page views

The site uses [Vercel Web Analytics](https://vercel.com/docs/analytics) (the `<Analytics />` line in `src/app/layout.tsx`). It sets no cookies and is free on the Hobby plan up to 50,000 events a month. It has to be switched on once: in the Vercel dashboard open the project, go to **Analytics** and click **Enable**. After that, the Analytics tab lists views per page, so each blog post shows up as its own row (`/blog/<slug>`).

### Images

Images live in `public/`. If `public/profile.jpg` or a blog image is missing, the site falls back to the original remote copy (the GitHub avatar, the DEV image) so the build never breaks.

## Libraries

- `next`, `react`, `react-dom`: framework and UI
- `geist`: the Geist Sans and Geist Mono fonts, self-hosted
- `gray-matter`: reads the front matter of blog posts
- `marked`: turns Markdown into HTML
- `@vercel/analytics`: page-view counts in the Vercel dashboard
- `simple-icons`: brand icons for the technology badges (only the icons used end up in the page)

Styling is plain CSS and the illustrations and diagrams are hand-written SVG, and the star background is a small canvas script, so there is no UI kit, CSS framework or animation library to keep up to date.

## History

This replaces the 2021 Create React App version of this repo (React 17, MUI, react-router). The `portfolio` repo is meant to be folded in here as well; see `content/portfolio/README.md`.
