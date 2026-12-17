/**
 * Site-wide identity. Edit this file to change the name, intro, photo or social links.
 *
 * PHOTO: the site shows `public/profile.jpg`. To swap it, replace that one file
 * (square image, 460px or larger). If the file is missing, the site falls back to
 * `photoFallback` (the GitHub avatar) so the build never breaks.
 */
export const site = {
  name: "Nishad Aherrao",
  shortName: "Nishad",
  handle: "nishad10",
  role: "Security Engineer",
  company: "Meta",
  location: "Washington, D.C.",
  tagline: "Security engineer at Meta, working in the security and integrity domain.",
  description:
    "Nishad Aherrao is a security engineer at Meta. Personal projects, homelab notes and blog posts.",
  photo: "/profile.jpg",
  photoFallback: "https://avatars.githubusercontent.com/u/16937970?v=4",
  intro: [
    "Hi, I'm Nishad. I'm a security engineer at Meta, working in the security and integrity domain.",
    "I'm full stack at heart and have built several projects from the ground up: database, backend and front end. I love building things in my own time: web apps, bots, browser extensions and small tools, plus a homelab that keeps growing.",
  ],
  facts: [
    { label: "Focus", value: "Security and integrity" },
    { label: "Stack", value: "JavaScript, Python, Hack, React" },
    { label: "Studied", value: "B.S. Computer Science, UT Arlington" },
    { label: "Off the clock", value: "Travelling, cooking, video games" },
  ],
} as const;

export type SocialId = "github" | "linkedin" | "dev" | "x";

export type Social = {
  id: SocialId;
  label: string;
  handle: string;
  url: string;
  blurb: string;
  /** Set to false to hide a link everywhere without deleting it. */
  enabled: boolean;
};

export const socials: Social[] = [
  {
    id: "github",
    label: "GitHub",
    handle: "nishad10",
    url: "https://github.com/nishad10",
    blurb: "Code and personal projects",
    enabled: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "in/nishad10",
    url: "https://www.linkedin.com/in/nishad10",
    blurb: "Work history",
    enabled: true,
  },
  {
    id: "dev",
    label: "DEV",
    handle: "@nishad10",
    url: "https://dev.to/nishad10",
    blurb: "Where the blog started",
    enabled: true,
  },
  {
    // Hidden for now: the profile could not be checked automatically when the
    // site was built. Flip `enabled` to true once you confirm the link opens.
    id: "x",
    label: "X",
    handle: "@nishad1O",
    url: "https://x.com/nishad1O",
    blurb: "Occasional posts",
    enabled: false,
  },
];

export const activeSocials = socials.filter((s) => s.enabled);
