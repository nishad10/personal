/**
 * Projects shown on /projects (one row each), on their own page at /projects/<slug>,
 * and (when `featured`) on the home page.
 *
 * HOW TO UPDATE A PROJECT
 *  - `summary`: the one or two sentences shown in the row.
 *  - `sections`: the write-up on the project's own page. Each section has a `title` and
 *    either `body` (paragraphs) or `list` (bullet points), or both.
 *  - `demo`: which interactive block to show on the project's page. `kind: "real"` means
 *    the actual algorithm runs in the browser; `kind: "mock"` means an illustration, and
 *    the page labels it as a mock.
 *  - `live`: add `{ url, label }` only for a link you have opened and seen working.
 *  - `image`: drop a screenshot in `public/projects/` and set `image: "/projects/<file>"`.
 *    Until then the row shows a generated illustration picked by `art`.
 *  - `post`: slug of a blog post in `content/blog/` that goes with the project.
 */
export type ProjectArt =
  | "map"
  | "pixels"
  | "tab"
  | "face"
  | "globe"
  | "search"
  | "chat"
  | "shield"
  | "cipher"
  | "basket";

export type DemoId = "airport" | "search" | "newtab" | "face" | "prolog" | "fruitshop";

export type Section = { title: string; body?: string[]; list?: string[] };

export type Project = {
  slug: string;
  name: string;
  art: ProjectArt;
  year: string;
  summary: string;
  /** The write-up shown on the project's own page. */
  sections: Section[];
  demo?: { id: DemoId; kind: "real" | "mock"; /** Badge text; defaults to "Live playground" or "Mock". */ label?: string; title: string; blurb: string };
  tags: string[];
  repos?: { label: string; url: string }[];
  live?: { url: string; label: string };
  image?: string;
  post?: string;
  featured?: boolean;
  status?: string;
};

export const projects: Project[] = [
  {
    slug: "json-flow-viewer",
    name: "JSON Flow Viewer",
    art: "tab",
    year: "2026",
    summary:
      "A VS Code extension (with a web version) that turns JSON and JSONL files into a flowchart, built to stay fast on files with millions of nodes, where the viewers I tried give up.",
    sections: [
      {
        title: "Why I built it",
        body: [
          "I spend a lot of time in JSON logs from my reinforcement learning experiments: thousands of near-identical step objects in one file, twenty thousand nodes in a small one and well over two hundred thousand in a big one. The flowchart viewer I found on the VS Code Marketplace gave up somewhere around ten thousand nodes, so I built the one I wanted.",
        ],
      },
      {
        title: "What it does",
        body: [
          "Open any .json or .jsonl file as a flowchart of cards: one card per object or array, its primitive values as rows inside it, and numeric grids drawn as heatmaps instead of hundreds of tiny nodes. On top of that: full-text search with jump-to-result, bookmarks, an array profiler, a walk mode that steps through records, a predicate filter, and a compare view that diffs two files.",
          "It is published on the VS Code Marketplace, and the web version at the demo link runs the same engine entirely in your browser: pick a file and it never leaves your machine.",
        ],
      },
      {
        title: "How it works",
        list: [
          "Index, don't parse: one streaming pass records every node's byte offset, type, depth and child count into flat arrays. A node is only materialized when you expand it.",
          "Draw only what is expanded: a Canvas 2D renderer over aggregated cards, with a tidy-tree layout over the visible cards only. A 200k-node file opens as three cards.",
          "Layout, not drawing, is the real bottleneck in graph viewers, and JSON is a tree, so no graph layout engine is needed.",
          "Stress-tested rather than vibes-based: the harness indexed a synthetic file of about ten million nodes on a small shared VM. The practical ceiling on a desktop is RAM, not the renderer.",
          "The engine (indexer, display model, layout) is a standalone npm package, @nishad10/json-flow-viewer-core, so other tools can build on it.",
        ],
      },
    ],
    tags: ["VS Code extension", "TypeScript", "Canvas", "Open source"],
    repos: [{ label: "json-flow-viewer", url: "https://github.com/nishad10/json-flow-viewer" }],
    live: { url: "https://nishad10.github.io/json-flow-viewer/", label: "Try the live demo" },
    image: "/projects/json-flow-viewer.webp",
    post: "shipping-my-first-vs-code-extension",
    status: "Shipped",
  },
  {
    slug: "pinnedmaps",
    name: "PinnedMaps",
    art: "map",
    year: "2025 to now",
    summary:
      "A daily map guessing game: read the pattern of pins on the map and work out what they have in common.",
    sections: [
      {
        title: "What it does",
        body: [
          "Each puzzle drops a set of pins on a map. You zoom in, look at where they cluster and what sits under them, and guess the category that ties them together.",
          "You get three guesses, with an optional hint if you want one. It is built around one new puzzle a day.",
        ],
      },
      {
        title: "Where it stands",
        body: ["It is still being built. The game is live and playable at the link above while the puzzle list grows."],
      },
    ],
    tags: ["Web game", "Maps", "Daily puzzle"],
    live: { url: "https://pinned-maps.vercel.app", label: "Play it" },
    featured: true,
    status: "In progress",
  },
  {
    slug: "file2png",
    name: "File2PNG",
    art: "pixels",
    year: "2020",
    summary:
      "Turns any file or folder into a PNG image you can share, then restores the original from the image.",
    sections: [
      {
        title: "What it does",
        body: [
          "File2PNG stores a file inside a picture. The bytes of the file become the red, green and blue values of the pixels, so the picture looks like coloured noise, and reading the pixels back gives you the same file again.",
          "There are two versions. File2PNG is a shell script built on ImageMagick. File2PNGWeb is the same idea as a web page: drop in a file and it is converted right in your browser, with nothing uploaded to a server.",
          "It hides nothing. Anyone who has the PNG can get the file back; the point is to carry a file around in a format that image hosts accept.",
        ],
      },
      {
        title: "How it works",
        list: [
          "A pixel in an 8-bit RGB image is three bytes, one each for red, green and blue. So three bytes of the file fit in one pixel.",
          "A short text trailer is added after the file with its size, name and SHA-256 checksum.",
          "The image is a square: pixels = bytes / 3, and each side is floor(sqrt(pixels)) + 1, which always leaves room for every byte. The space left over is filled with zeros.",
          "The bytes are written out as pixels and saved as PNG. PNG is lossless, so the bytes come back exactly.",
          "Restoring runs the same steps backwards: read the pixels as bytes, find the trailer, cut the file out at the stored size and check the SHA-256.",
        ],
      },
      {
        title: "Where it came from",
        body: [
          "I forked the script during the youtube-dl takedown in October 2020 to learn how it works, fixed archive handling by piping the file into ImageMagick, and wrote the walkthrough in the blog post linked above.",
        ],
      },
      {
        title: "Limits",
        list: [
          "The web version takes files up to 100 MB, because the whole file is held in memory in the browser tab.",
          "If a site re-compresses or resizes the image, which most social sites do, the bytes change and the file cannot be restored. Share the PNG as a file.",
        ],
      },
    ],
    tags: ["Shell", "ImageMagick", "Next.js"],
    repos: [
      { label: "File2PNG", url: "https://github.com/nishad10/File2PNG" },
      { label: "File2PNGWeb", url: "https://github.com/nishad10/File2PNGWeb" },
    ],
    live: { url: "https://file2pngweb.vercel.app", label: "Try it in the browser" },
    post: "steganography-folder-image",
    featured: true,
  },
  {
    slug: "face-recognition-security",
    name: "Face Recognition Security",
    art: "face",
    year: "2020",
    summary:
      "Watches a camera feed, recognises the faces it knows and emails you when a stranger shows up.",
    sections: [
      {
        title: "What it does",
        body: [
          "A small desktop program, written in Python as a class project. You give it pictures of the people you know. It reads the webcam, finds the faces in the video and writes a name under each one it recognises.",
          "A face that matches nobody is labelled Unknown, and the program can email you an alert.",
        ],
      },
      {
        title: "How it works",
        list: [
          "Find faces. Each video frame goes through YuNet, a small face detector from the OpenCV model zoo, which returns a box around every face.",
          "Turn each face into numbers. Every face is cropped, straightened and passed to SFace, also from the OpenCV model zoo, which gives back a list of 128 numbers called an encoding. Pictures of the same person give similar encodings.",
          "Compare. Each face from the camera is compared with each known face using cosine similarity: 1.0 means identical and around 0 means unrelated.",
          "Decide. If the best similarity is 0.363 or higher, the cut-off OpenCV suggests for SFace, the face gets that person's name. Otherwise it is Unknown.",
          "Alert. An unknown face triggers an alert email straight away. After that the program waits 30 seconds before sending another, so you are not flooded while someone stands in front of the camera.",
        ],
        body: [
          "To save time only every other frame is checked, and faces are looked for on a copy of the frame shrunk to at most 640 pixels on its longer side.",
        ],
      },
      {
        title: "Why there is no live version",
        body: [
          "The program needs a camera and a desktop window, so it only runs on your own computer. The walkthrough on this page is a mock of the flow, drawn for this site.",
        ],
      },
    ],
    demo: {
      id: "face",
      kind: "mock",
      title: "Walk through the flow",
      blurb:
        "This is a mock. The faces are drawings, the similarity numbers are examples in the range the real program produced in its tests, and no camera is used and no email is sent.",
    },
    tags: ["Python", "OpenCV", "YuNet", "SFace"],
    repos: [
      {
        label: "faceRecognitionSecurity",
        url: "https://github.com/nishad10/faceRecognitionSecurity",
      },
    ],
    featured: true,
  },
  {
    slug: "wholesome-reddit",
    name: "Wholesome Reddit New Tab",
    art: "tab",
    year: "2023",
    summary:
      "A Chrome extension that replaces the new tab page with a wholesome picture pulled from Reddit.",
    sections: [
      {
        title: "What it does",
        body: [
          "Every time you open a new tab, you get one wholesome picture from Reddit, centred on a dark background. Clicking the picture opens the Reddit post it came from.",
          "A small popup behind the toolbar icon is a checklist of subreddits, so you choose which ones are in the mix: r/wholesomememes, r/Eyebleach, r/aww, r/rarepuppers and r/tuckedinkitties.",
        ],
      },
      {
        title: "How it works",
        list: [
          "Pick one subreddit at random from the ones you have ticked. If nothing is ticked, all of them are used.",
          "Ask Reddit for that subreddit's current posts through its public JSON feed.",
          "Keep the posts that link straight to an image (jpg, png, webp, gif or bmp) and are not marked NSFW.",
          "Show one of them, picked at random. If Reddit cannot be reached or the batch has no direct image links, the page shows a short message.",
        ],
        body: [
          "The new tab page and the popup are separate pages built with React, so they share nothing in memory. The saved checklist in Chrome's synced storage is the only link between them. It is a Manifest V3 extension, bundled with Webpack.",
        ],
      },
    ],
    demo: {
      id: "newtab",
      kind: "real",
      label: "Live, with a mock fallback",
      title: "Open a new tab",
      blurb:
        "This runs the extension's own steps in your browser and asks Reddit directly. Reddit often refuses requests that come from other websites, so when that happens the simulator says so and shows a drawn placeholder. The placeholder mode is a mock.",
    },
    tags: ["Chrome extension", "React", "Manifest V3"],
    repos: [
      {
        label: "wholesome-reddit-chrome-extension",
        url: "https://github.com/nishad10/wholesome-reddit-chrome-extension",
      },
    ],
  },
  {
    slug: "closest-airport",
    name: "closestAirport",
    art: "globe",
    year: "2019",
    summary:
      "Finds the five airports nearest to any point on Earth using great-circle distance.",
    sections: [
      {
        title: "What it does",
        body: [
          "Give it a latitude and longitude and it prints the five closest airports with the distance to each in miles. Distances are measured along the curve of the Earth, not in a straight line through it.",
          "It is a C++ command-line program. The airport list is the OpenFlights data set, 7,698 airports.",
        ],
      },
      {
        title: "How it works",
        list: [
          "Load. Every line of the airport file is read once and the name, latitude and longitude are kept in memory.",
          "Pre-filter with a box. Working out a great-circle distance for every airport on every search is wasteful. The program first keeps only the airports inside a box of 250 km around you, which is two cheap comparisons per airport. A degree of longitude gets shorter towards the poles, so the box gets wider in degrees the further you are from the equator.",
          "Great-circle distance. For the few airports left in the box, the distance is calculated with the haversine formula.",
          "Sort and check. The candidates are sorted by distance. If there are fewer than five, or the fifth is further away than the box radius, the box grows by another 250 km and the search repeats. A square box has corners that are further away than its edges, so without this check an airport just outside an edge could be closer than one in a corner.",
        ],
        body: [
          "This is where the speed comes from: for a point in central Paris only 95 of the 7,698 airports need a distance calculation.",
        ],
      },
    ],
    demo: {
      id: "airport",
      kind: "real",
      title: "Try it",
      blurb:
        "This is the real search, ported from C++ to TypeScript and running in your browser on the same airport list. Nothing is sent anywhere.",
    },
    tags: ["C++", "Geometry", "OpenFlights data"],
    repos: [
      { label: "closestAirport", url: "https://github.com/nishad10/closestAirport" },
    ],
  },
  {
    slug: "search-engine",
    name: "searchEngine",
    art: "search",
    year: "2020",
    summary:
      "A small search engine that takes a query and returns the document that matches it best.",
    sections: [
      {
        title: "What it does",
        body: [
          "Point it at a folder of text files, give it a query, and it tells you which document matches best and how strong the match is. It is a Python script written for a class.",
          "The sample documents are 30 transcripts of US presidential debates from 1960 to 2012. Ask for 'terror attack' and it returns the first Bush and Kerry debate of 2004.",
        ],
      },
      {
        title: "How it works",
        list: [
          "Clean up the text. Each document is lower-cased and split into words. Common words like 'the' and 'and' are dropped, and the rest are stemmed with the Porter stemmer so 'attack', 'attacks' and 'attacked' count as the same word.",
          "Weigh every word in every document with tf-idf. Term frequency is 1 + log10 of how often the word appears in the document. Inverse document frequency is log10 of the number of documents divided by the number that contain the word, so a rare word scores high and a word in every document scores 0.",
          "Normalise each document's weights so long documents do not win just by being long.",
          "Weigh the query the same way, using term frequency only.",
          "Score. For each document, multiply the query weight and the document weight of every query word and add them up. This is the cosine similarity, and the highest score wins.",
        ],
      },
    ],
    demo: {
      id: "search",
      kind: "real",
      title: "Try it",
      blurb:
        "This is the real scoring, ported from Python to TypeScript and running in your browser over the same 30 debate transcripts. The word counts were worked out ahead of time; the weighting and ranking happen here.",
    },
    tags: ["Python", "NLTK", "tf-idf", "Cosine similarity"],
    repos: [{ label: "searchEngine", url: "https://github.com/nishad10/searchEngine" }],
  },
  {
    slug: "prolog-parent-ai",
    name: "prologParentAI",
    art: "chat",
    year: "2019",
    summary:
      "A chatbot that talks like a parent when a child gets home from school, asking about the day and following up on the answers.",
    sections: [
      {
        title: "What it does",
        body: [
          "The bot holds a short after-school conversation. It asks yes or no questions about the child's day: what they played, what they ate, what they saw. A yes earns a follow-up question about that activity; a no moves the chat on to something else.",
          "The knowledge base is written in Prolog. A Python program runs the conversation on screen and asks Prolog what to say next.",
        ],
      },
      {
        title: "How it works",
        list: [
          "The Prolog file lists activities in five groups: play, eat, do, see and argue. Each group has its own follow-up: find_it_fun for play, eat_it_all for eat, find_it_helpful for do, find_it_beautiful for see and get_punishment for argue.",
          "Some activities sit in more than one group. Build is something a child can both do and play, and draw turns up under do and see.",
          "Three rules pick the questions. related(X, Y) holds when X and Y share a group, so the next question can stay on a topic the child liked. followup(X, Y) gives the follow-up that belongs to X's group. random(X) matches any activity in the file.",
          "The ask rules try them in order: first a question related to the last liked activity that has not been asked yet, then an unrelated one, then any unasked one. The chat ends when no rule finds anything left to ask.",
          "Python talks to Prolog through pyswip and shows each question in a dialog box from easygui. It remembers the answers by adding facts to the running program: like and dislike record how each activity went, and history records what has been asked, so nothing comes up twice even when an activity belongs to two groups.",
          "A liked activity in a group keeps the chat in that group. A disliked one sends it off to a different group, on the idea that a child who did not enjoy one playground game probably did not enjoy the rest either, and it comes back to that group later.",
        ],
        body: [
          "The chat opens on playground with a 'Welcome back!' greeting. After that, each question starts with a reaction picked at random from a positive or negative list, matching how the last answer went.",
        ],
      },
    ],
    demo: {
      id: "prolog",
      kind: "real",
      title: "Talk to the parent bot",
      blurb:
        "This is the project's own logic running in your browser: the knowledge base from logic.pl loads into Tau Prolog, and the same ask, related and followup rules choose every question. Answer with the buttons and the bot keeps track of what you said, the way the Python program did with its dialog boxes.",
    },
    tags: ["Prolog", "Python", "pyswip", "Chatbot"],
    repos: [
      { label: "prologParentAI", url: "https://github.com/nishad10/prologParentAI" },
    ],
  },
  {
    slug: "fruit-sell",
    name: "fruitSell",
    art: "basket",
    year: "2019",
    summary:
      "A fruit shop order page: pick how many apples, oranges and bananas, watch the total update as you type, and get a receipt for the order.",
    sections: [
      {
        title: "What it does",
        body: [
          "A small fruit shop that runs on a PHP server. The order form takes a name, quantities for three fruits — apples at 69¢, oranges at 59¢ and bananas at 39¢ — and a payment method: Visa, Master Card or Discover.",
          "Submitting the order shows a receipt page with the customer name, the quantity, rate and cost of each fruit, the payment method and the total.",
        ],
      },
      {
        title: "How it works",
        list: [
          "JavaScript validates the form as it is filled in. The name has to be non-empty and use only letters, numbers and spaces; each quantity has to be a number, and a bad one turns the total into NaN.",
          "The total is recalculated on every change: apples × $0.69 + oranges × $0.59 + bananas × $0.39. The Submit button stays disabled until the name and all three quantities are valid.",
          "On submit, a PHP script adds the ordered quantities to a running tally of fruit sold kept in a text file, then redirects to the receipt page with the order carried in the URL.",
          "The receipt page renders the order as a table, working out each line's cost from its quantity and rate, and shows the payment method and the total the form calculated.",
          "Bootstrap provides the styling, and the fruit icons on the form are SVG files.",
        ],
      },
    ],
    demo: {
      id: "fruitshop",
      kind: "real",
      title: "Order some fruit",
      blurb:
        "The shop itself, running in your browser: the same fruits, prices and validation rules as the original form, the same live total, and the same receipt — with the PHP receipt step ported to JavaScript, so the whole order runs on this page and nothing is sent anywhere.",
    },
    tags: ["HTML", "JavaScript", "PHP", "Bootstrap"],
    repos: [{ label: "fruitSell", url: "https://github.com/nishad10/fruitSell" }],
  },
  {
    slug: "superchat",
    name: "Superchat",
    art: "chat",
    year: "2019",
    summary:
      "A desktop chat app with chatrooms, sign-up and login, message history and spell check.",
    sections: [
      {
        title: "What it does",
        body: [
          "A chat client and server pair. People sign up, log in, join a chatroom and talk; the app keeps message history and checks spelling as you type.",
        ],
      },
      {
        title: "How it works",
        body: [
          "Both halves are written in C++ on top of the Asio networking library. The server keeps up to ten chatrooms going for as many as fifty users.",
          "The requirements, design mock-ups and test report are kept in the repo.",
        ],
      },
    ],
    tags: ["C++", "Asio", "Client and server"],
    repos: [{ label: "superchat", url: "https://github.com/nishad10/superchat" }],
  },
  {
    slug: "utacsec",
    name: "UTA CSEC website",
    art: "shield",
    year: "2019",
    summary:
      "The full-stack website I built for the UTA Cybersecurity Club, with an admin dashboard for events.",
    sections: [
      {
        title: "What it does",
        body: [
          "It was the club's official website. Members could create accounts and log in; club officers could add, edit and remove events from a dashboard and see them appear on the site straight away.",
        ],
      },
      {
        title: "How it works",
        body: [
          "A MERN app: React and Redux on the front, Node.js and Express behind it, MongoDB for storage.",
        ],
      },
    ],
    tags: ["React", "Redux", "Node.js", "Express", "MongoDB"],
    repos: [{ label: "utacsec", url: "https://github.com/nishad10/utacsec" }],
  },
  {
    slug: "rot13-substitution",
    name: "ROT13 and substitution ciphers",
    art: "cipher",
    year: "2019",
    summary:
      "Encrypts and decrypts text files with ROT13 and substitution ciphers.",
    sections: [
      {
        title: "What it does",
        body: [
          "A C++ program from my first steps into security. ROT13 shifts every letter thirteen places, so running it twice gives the text back. The substitution cipher swaps each letter for another using a key alphabet.",
        ],
      },
    ],
    tags: ["C++", "Classical ciphers"],
    repos: [
      {
        label: "rot13andSubstitutionEncrypt",
        url: "https://github.com/nishad10/rot13andSubstitutionEncrypt",
      },
    ],
  },
];

/** Smaller repos listed at the bottom of /projects. */
export const moreRepos: { name: string; url: string; note: string }[] = [
  {
    name: "csecDiscordBot",
    url: "https://github.com/nishad10/csecDiscordBot",
    note: "Discord bot for the UTA Cybersecurity Club, mainly for event RSVPs from chat",
  },
  {
    name: "discordBot",
    url: "https://github.com/nishad10/discordBot",
    note: "Discord bot for the Radium Core cryptocurrency server",
  },
  {
    name: "telegramBot",
    url: "https://github.com/nishad10/telegramBot",
    note: "Telegram bot for the Radium Core cryptocurrency channel",
  },
  {
    name: "OOPIcecreamSellSoftware",
    url: "https://github.com/nishad10/OOPIcecreamSellSoftware",
    note: "Ice cream shop software that tracks orders, inventory and profit",
  },
  {
    name: "reactMERNStarterKit",
    url: "https://github.com/nishad10/reactMERNStarterKit",
    note: "My MERN starter kit for new React projects",
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
