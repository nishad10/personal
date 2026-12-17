/**
 * Technologies shown as badges on /experience.
 *
 * TO EDIT: add, remove or reorder lines. Each item is `{ name, icon }`.
 *  - `icon` is a Simple Icons slug (https://simpleicons.org, e.g. "python", "nextdotjs").
 *  - Leave `icon` out when there is no brand icon; the badge then shows the first
 *    letters of the name instead.
 * Most items are backed by something public: a repo on GitHub, the homelab page,
 * or the intro on the home page. TypeScript and Docker were added at Nishad's request.
 * Delete anything that no longer fits.
 */
export type Tech = { name: string; icon?: string };
export type TechGroup = { title: string; note?: string; items: Tech[] };

export const techGroups: TechGroup[] = [
  {
    title: "Languages",
    items: [
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Python", icon: "python" },
      { name: "Hack" },
      { name: "C++", icon: "cplusplus" },
      { name: "Bash", icon: "gnubash" },
      { name: "HTML", icon: "html5" },
      { name: "CSS", icon: "css" },
      { name: "Prolog" },
    ],
  },
  {
    title: "Front end",
    items: [
      { name: "React", icon: "react" },
      { name: "Redux", icon: "redux" },
      { name: "Next.js", icon: "nextdotjs" },
      { name: "React Router", icon: "reactrouter" },
      { name: "MUI", icon: "mui" },
      { name: "Webpack", icon: "webpack" },
      { name: "Babel", icon: "babel" },
      { name: "Chrome extensions", icon: "googlechrome" },
    ],
  },
  {
    title: "Back end and data",
    items: [
      { name: "Node.js", icon: "nodedotjs" },
      { name: "Express", icon: "express" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Firebase", icon: "firebase" },
      { name: "Discord bots", icon: "discord" },
      { name: "Telegram bots", icon: "telegram" },
      { name: "Spotify Web API", icon: "spotify" },
    ],
  },
  {
    title: "Libraries and tools",
    items: [
      { name: "OpenCV", icon: "opencv" },
      { name: "NumPy", icon: "numpy" },
      { name: "NLTK" },
      { name: "ImageMagick" },
      { name: "Docker", icon: "docker" },
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
      { name: "npm", icon: "npm" },
      { name: "Yarn", icon: "yarn" },
      { name: "ESLint", icon: "eslint" },
      { name: "Vercel", icon: "vercel" },
      { name: "Netlify", icon: "netlify" },
    ],
  },
  {
    title: "Homelab",
    note: "What runs on the server at home. More on the Homelab page.",
    items: [
      { name: "Proxmox", icon: "proxmox" },
      { name: "Linux", icon: "linux" },
      { name: "ZFS", icon: "openzfs" },
      { name: "Home Assistant", icon: "homeassistant" },
      { name: "Grafana", icon: "grafana" },
      { name: "InfluxDB", icon: "influxdb" },
      { name: "Tailscale", icon: "tailscale" },
      { name: "Pi-hole", icon: "pihole" },
      { name: "Raspberry Pi", icon: "raspberrypi" },
      { name: "Plex", icon: "plex" },
      { name: "Immich", icon: "immich" },
      { name: "Paperless-ngx", icon: "paperlessngx" },
      { name: "llama.cpp" },
      { name: "NVIDIA GPU", icon: "nvidia" },
    ],
  },
];
