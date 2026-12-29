---
title: "Shipping my first VS Code extension in hours, with Muse"
date: "2026-12-20"
summary: "I wanted a flowchart view for my RL episode logs and the existing viewer gave up at 10k nodes, so I built one that indexes instead of parsing — and shipped it to the Marketplace, npm, and the web in a day, with Muse as my pair."
project: "json-flow-viewer"
tags: ["VS Code", "Open source", "AI"]
---

## The annoyance

I spent a stretch learning RL, and I was staring at JSON all day — episode logs from training runs, PPO runs, watching how a trained agent performs. Every file has thousands of near-identical step objects. I wanted a flowchart view of that data, not a tree. The flowchart viewer I found gave up around ten thousand nodes; my small logs have twenty thousand. On the surface it looked simple — I had used canvas before, and visualizing JSON felt like it should be easy, even at scale.

![JSON Flow Viewer inside VS Code, showing an RL episode log as a flowchart — 19,857 nodes in the file, 54 cards on screen](/blog/json-flow-vscode.webp)

## The ideas that made it work

The obvious way to build this is to parse the file into a tree and draw the tree. That is also what makes other viewers slow: a 200k-node file becomes 200k things to lay out and draw.

So instead: **index, don't parse.** The viewer makes one pass over the raw text and, for every node, writes down just a few facts — where it starts in the file, what type it is, how deep it sits, and how many children it has — into simple flat lists. It never builds the tree. When you click to expand something, only then does it go back to that spot in the file and read the actual values. Everything you never open is never loaded.

**Draw only what's expanded.** The screen shows one card per object or array, with its simple values as rows inside the card, and big grids of numbers drawn as a heatmap instead of hundreds of tiny boxes. A 200k-node file opens as three cards. You expand your way down, and the viewer only ever draws the part you are looking at.

![An expanded card next to a 16×24 grid drawn as a heatmap instead of hundreds of tiny boxes](/blog/json-flow-heatmap.webp)

**Layout is the real bottleneck, not drawing.** Working out where thousands of boxes should go is the expensive part in most graph tools. But JSON is a tree, and trees have a simple, fast layout — and as long as you only lay out the cards currently on screen, it stays instant.

![The web demo: a sample document laid out as a flowchart of cards, with the minimap in the corner](/blog/json-flow-overview.webp)

I stress-tested it on a synthetic file with about 10 million nodes, and it held up. On a normal desktop, the practical limit is your RAM, not the viewer.

## Muse did the rest with me

I built this with Muse as my pair the whole way — no hiding that. The part that surprised me was the publishing grind: creating the accounts, setting up the publisher and organizations, listing the extension on the Marketplace, putting the web viewer and the core engine on npm, and wiring up auto-publishing so a version tag ships everything on its own. With Muse driving my PC and clicking through the same pages I would have, that whole stretch was a piece of cake instead of an afternoon of forms.

## Links

- [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=nishad10.json-flow-viewer)
- [Live web demo](https://nishad10.github.io/json-flow-viewer/)
- [GitHub](https://github.com/nishad10/json-flow-viewer)
- [npm core package](https://www.npmjs.com/package/@nishad10/json-flow-viewer-core)
