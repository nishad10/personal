/** Decorative black hole for the home page hero: a dark core, a thin bright ring and a tilted glowing disc. */
export default function BlackHole() {
  return (
    <svg className="blackhole" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="bh-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0.28" style={{ stopColor: "var(--indigo)" }} stopOpacity="0" />
          <stop offset="0.42" style={{ stopColor: "var(--indigo)" }} stopOpacity="0.22" />
          <stop offset="0.7" style={{ stopColor: "var(--teal)" }} stopOpacity="0.06" />
          <stop offset="1" style={{ stopColor: "var(--teal)" }} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bh-disc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--teal)" }} stopOpacity="0" />
          <stop offset="0.25" style={{ stopColor: "var(--teal)" }} stopOpacity="0.75" />
          <stop offset="0.5" style={{ stopColor: "var(--hot)" }} stopOpacity="0.95" />
          <stop offset="0.75" style={{ stopColor: "var(--indigo)" }} stopOpacity="0.75" />
          <stop offset="1" style={{ stopColor: "var(--indigo)" }} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bh-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--hot)" }} />
          <stop offset="1" style={{ stopColor: "var(--indigo)" }} />
        </linearGradient>
        <clipPath id="bh-front"><rect x="0" y="200" width="400" height="200" /></clipPath>
      </defs>
      <circle cx="200" cy="200" r="200" fill="url(#bh-halo)" />
      <g transform="rotate(-18 200 200)">
        {/* far side of the disc, behind the core */}
        <ellipse cx="200" cy="200" rx="176" ry="34" fill="none" stroke="url(#bh-disc)" strokeWidth="5" opacity="0.5" />
        <ellipse cx="200" cy="200" rx="138" ry="24" fill="none" stroke="url(#bh-disc)" strokeWidth="3" opacity="0.35" />
        {/* light bent over the top of the core */}
        <path d="M128 200a72 72 0 0 1 144 0" fill="none" stroke="url(#bh-ring)" strokeWidth="2" opacity="0.5" />
        <circle cx="200" cy="200" r="60" fill="#000000" />
        <circle className="bh-rim" cx="200" cy="200" r="61" fill="none" stroke="url(#bh-ring)" strokeWidth="1.6" opacity="0.85" />
        {/* near side of the disc, in front of the core */}
        <g clipPath="url(#bh-front)">
          <ellipse cx="200" cy="200" rx="176" ry="34" fill="none" stroke="url(#bh-disc)" strokeWidth="6" />
          <ellipse cx="200" cy="200" rx="138" ry="24" fill="none" stroke="url(#bh-disc)" strokeWidth="3.5" opacity="0.7" />
          <ellipse cx="200" cy="200" rx="104" ry="15" fill="none" stroke="url(#bh-disc)" strokeWidth="2" opacity="0.5" />
        </g>
      </g>
    </svg>
  );
}
