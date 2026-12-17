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
| Projects, live links, screenshots | `content/projects.ts` (screenshots go in `public/projects/`) |
| Work history and education | `content/experience.ts` |
| Homelab page text | `content/homelab.ts` |
| Homelab diagrams | `src/components/Diagrams.tsx` |
| Blog posts | one Markdown file per post in `content/blog/` |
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

### Images

Images live in `public/`. If `public/profile.jpg` or a blog image is missing, the site falls back to the original remote copy (the GitHub avatar, the DEV image) so the build never breaks.

## Libraries

- `next`, `react`, `react-dom`: framework and UI
- `geist`: the Geist Sans and Geist Mono fonts, self-hosted
- `gray-matter`: reads the front matter of blog posts
- `marked`: turns Markdown into HTML

Styling is plain CSS and the illustrations and diagrams are hand-written SVG, so there is no UI kit, CSS framework or animation library to keep up to date.

## History

This replaces the 2021 Create React App version of this repo (React 17, MUI, react-router). The `portfolio` repo is meant to be folded in here as well; see `content/portfolio/README.md`.
