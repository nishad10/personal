import type { SocialId } from "@content/site";

type P = { className?: string };
const base = { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;
const line = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const GitHubIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>
);
export const LinkedInIcon = (p: P) => (
  <svg {...base} {...p}><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>
);
export const DevIcon = (p: P) => (
  <svg {...base} {...p}><path d="M7.42 10.05c-.18-.16-.46-.23-.84-.23H6v4.36h.58c.37 0 .66-.08.84-.23.2-.16.3-.42.3-.78v-2.34c0-.36-.1-.62-.3-.78ZM21 2H3a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1ZM9.2 13.2c0 .84-.52 2.1-2.16 2.1H4.5V8.67h2.6c1.6 0 2.1 1.26 2.1 2.1v2.43Zm4.9-3.35h-2.4v1.73h1.47v1.18H11.7v1.72h2.4v1.19h-2.8a.8.8 0 0 1-.82-.78V9.47a.8.8 0 0 1 .78-.8h2.84v1.18Zm4.68 4.63c-.6 1.38-1.66 1.1-2.13 0l-1.73-5.8h1.46l1.33 4.56 1.33-4.56h1.46l-1.72 5.8Z"/></svg>
);
export const XIcon = (p: P) => (
  <svg {...base} {...p}><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"/></svg>
);
export const ArrowRight = (p: P) => (<svg {...line} {...p}><path d="M5 12h14M13 6l6 6-6 6"/></svg>);
export const ArrowUpRight = (p: P) => (<svg {...line} {...p}><path d="M7 17 17 7M8 7h9v9"/></svg>);
export const PinIcon = (p: P) => (<svg {...line} {...p}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/></svg>);
export const Sparkle = (p: P) => (
  <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden {...p}><path d="M32 4c2 14 12 24 28 28-16 4-26 14-28 28-2-14-12-24-28-28C20 28 30 18 32 4Z" opacity=".9"/></svg>
);

export function SocialIcon({ id, className }: { id: SocialId; className?: string }) {
  if (id === "github") return <GitHubIcon className={className} />;
  if (id === "linkedin") return <LinkedInIcon className={className} />;
  if (id === "dev") return <DevIcon className={className} />;
  return <XIcon className={className} />;
}
