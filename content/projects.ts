/**
 * Projects shown on /projects and (when `featured`) on the home page.
 *
 * HOW TO UPDATE A PROJECT
 *  - `live`: add `{ url, label }` only for a link you have opened and seen working.
 *    Cards show a "Live" button when this is set and nothing when it is not.
 *  - `image`: drop a screenshot in `public/projects/` and set `image: "/projects/<file>"`.
 *    Until then the card shows a generated illustration picked by `art`.
 *  - `post`: slug of a blog post in `content/blog/` that goes with the project.
 *
 * Content from the old `portfolio` repo can be folded in here: one entry per project.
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

export type Project = {
  slug: string;
  name: string;
  art: ProjectArt;
  year: string;
  summary: string;
  /** What it does and how it works, in plain words. */
  details: string[];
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
    details: [
      "Each puzzle drops a set of pins on a map. You zoom in, look at where they cluster and what sits under them, and guess the category that ties them together.",
      "You get three guesses, with an optional hint if you want one. It is built around one new puzzle a day.",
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
    details: [
      "A shell script built on ImageMagick. It reads the file's raw bytes as RGB pixel values, works out the smallest square image that fits them, and writes that out as a PNG. Running it in reverse turns the pixels back into the original bytes.",
      "I forked it during the youtube-dl takedown in 2020 to learn how it works, fixed archive handling by piping the file into ImageMagick, and wrote the walkthrough in the blog post. File2PNGWeb is the same idea as a web page: drop in a file and it is converted right in your browser.",
    ],
    tags: ["Shell", "ImageMagick", "Steganography", "Next.js"],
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
    details: [
      "It uses the pre-built models from the open source face_recognition library to compare each face in the camera feed with the faces it already knows, and marks anyone else as unknown.",
      "When an unknown face turns up in the video, it notifies you by email. Written in Python with OpenCV handling the camera.",
    ],
    tags: ["Python", "OpenCV", "face_recognition"],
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
    details: [
      "Every new tab picks one of the subreddits you have ticked, fetches its recent posts, keeps the ones that are plain images and shows a random one.",
      "You choose which subreddits are in the mix. Built as a Manifest V3 extension with React and Webpack.",
    ],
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
      "Finds the airport nearest to any point on Earth using great-circle distance.",
    details: [
      "Give it your coordinates and it measures the distance to every airport in the OpenFlights data set along the curve of the Earth, not in a straight line through it, and returns the closest one.",
      "Written in C++ with a focus on performance when working through the full airport list.",
    ],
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
    details: [
      "It tokenises a folder of documents, weighs every word with tf-idf so rare, distinctive words count for more than common ones, and scores each document against the query with cosine similarity.",
      "The sample corpus is a set of US presidential debate transcripts: ask for 'terror attack' and it returns the debate that talks about it most, along with the score.",
    ],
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
    details: [
      "A client and server pair written in C++ on top of the Asio networking library. The server keeps up to ten chatrooms going for as many as fifty users.",
      "The requirements, design mock-ups and test report are kept in the repo.",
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
    details: [
      "Members could create accounts and log in; club officers could add, edit and remove events from a dashboard and see them appear on the site straight away.",
      "A MERN app: React and Redux on the front, Node.js and Express behind it, MongoDB for storage. It was the club's official website.",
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
    details: [
      "A C++ program from my first steps into security: ROT13 shifts every letter thirteen places, and the substitution cipher swaps each letter for another using a key alphabet.",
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
