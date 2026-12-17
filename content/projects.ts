/**
 * Projects shown on /projects (one row each), on their own page at /projects/<slug>,
 * and (when `featured`) on the home page.
 *
 * HOW TO UPDATE A PROJECT
 *  - `summary`: the one or two sentences shown in the row.
 *  - `sections`: the write-up on the project's own page. Each section has a `title` and
 *    either `body` (paragraphs) or `list` (bullet points), or both.
 *  - `revamp`: what the December 2026 cleanup changed. Leave it out if nothing changed.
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
  | "cipher";

export type DemoId = "airport" | "search" | "newtab" | "face";

export type Section = { title: string; body?: string[]; list?: string[] };

export type Project = {
  slug: string;
  name: string;
  art: ProjectArt;
  year: string;
  summary: string;
  /** The write-up shown on the project's own page. */
  sections: Section[];
  /** What the December 2026 cleanup changed. */
  revamp?: { intro?: string; items: string[]; note?: string };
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
    revamp: {
      intro: "The web version was rebuilt in December 2026:",
      items: [
        "Moved from Next.js 10, which no longer builds on current Node.js, to Next.js 16 and React 19.",
        "The PNG is now written and read with the fast-png library, which gives the exact bytes back. Drawing to a canvas does not guarantee that.",
        "Restoring a file now checks its SHA-256 against the one stored in the image and tells you whether it matches.",
        "Added tests for the conversion code, and a README with worked examples.",
      ],
    },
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
    revamp: {
      intro: "The program does the same job as the 2020 version, with these changes:",
      items: [
        "Face library. The first version used the face_recognition library, which is built on dlib. It has had no release since 2020, needs a C++ compiler to install, and with current dlib and NumPy the camera loop crashed as soon as a face came into view. The program now uses the YuNet and SFace models that work with plain OpenCV.",
        "Because the models are different, a match is now a cosine similarity of 0.363 or more, where it used to be a distance of 0.6 or less.",
        "Email. Gmail no longer lets apps sign in with a normal password, so alerts now use an app password. The first email goes out as soon as an unknown face is seen, and a failed email no longer stops the program.",
        "Adding a face. A new picture is used without restarting the program, and the picture you choose is copied, not moved.",
        "A missing camera now gives a clear message where it used to crash.",
        "Added tests that run without a camera or an email account.",
      ],
    },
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
    revamp: {
      items: [
        "Requests now use the browser's built-in fetch. This replaced axios 0.19, which was old and missing security fixes.",
        "Styling is plain CSS. This replaced styled-components, which was only used for two small wrappers.",
        "Removed antd, which was imported but never used, along with the TypeScript and Sass tooling left over from the template.",
        "Added tests for the shared logic: the subreddit list, the random pick, the image filter and saving the checklist.",
      ],
    },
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
    revamp: {
      intro: "The program was fixed up without changing what it does:",
      items: [
        "Airports with a comma in their name or city, such as Deadhorse, Alaska, were read with the wrong coordinates. The file is now parsed properly.",
        "The east to west size of the box used the longitude where it should have used the latitude.",
        "A search at longitude 180 never finished, and typing something that was not a number looped forever. Both are handled now.",
        "The top five could miss a closer airport that sat just outside the box. The search now keeps growing the box until that cannot happen.",
        "Searches near the 180 degree line and the poles now look across the line.",
        "Pi was written as 3.14, which put every distance off by about 0.05%.",
        "The hand-written bubble sort was replaced with the standard library sort.",
      ],
      note: "The playground on this page runs the fixed version. These fixes have not been pushed to the GitHub repo yet, so the code there is still the 2019 version.",
    },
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
    revamp: {
      items: [
        "A query with one word in the documents and one word not in them, like 'terror entropy', crashed. It now ignores the unknown word.",
        "The old version only looked at the ten best documents for each query word and estimated the rest. When the estimate was not good enough it printed 'fetch more' and gave no answer. It now scores every document exactly, so there is always an answer.",
        "It now considers every document that matches any word of the query. It used to look only at documents matching the first word.",
        "Running it without the stopword list, or without arguments, now prints what to do.",
        "Added an option to print the top N matches, and results are now the same on every machine.",
      ],
    },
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
    name: "prologParentAI",
    url: "https://github.com/nishad10/prologParentAI",
    note: "A chatbot that talks like a parent asking about your day at school",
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
