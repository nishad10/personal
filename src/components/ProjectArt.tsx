import type { ProjectArt as Kind } from "@content/projects";

/**
 * Theme colours come from the CSS variables via style props (SVG presentation
 * attributes cannot read var()), the pattern BlackHole.tsx uses. DIM/SOFT are
 * the neutral white washes, expressed as the text colour at low opacity.
 * Literal colours that remain are content, not theme: the pixel rainbow, the
 * window traffic-light dots, the fruit, and the near-black insets.
 */
const T = "var(--teal)";
const I = "var(--indigo)";
const dimStroke: React.CSSProperties = { stroke: "var(--text)", strokeOpacity: 0.14 };
const softFill: React.CSSProperties = { fill: "var(--text)", fillOpacity: 0.06 };
const softStroke: React.CSSProperties = { stroke: "var(--text)", strokeOpacity: 0.06 };

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: T }} />
        <stop offset="1" style={{ stopColor: I }} />
      </linearGradient>
    </defs>
  );
}

function Pin({ x, y, c = T, d = "" }: { x: number; y: number; c?: string; d?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="13" style={{ fill: c }} opacity="0.16" className={`pulse ${d}`} />
      <path d="M0 6c4-4.200 6.500-7.300 6.500-10.500a6.500 6.500 0 1 0-13 0C-6.500-1.300-4 1.800 0 6Z" style={{ fill: c }} />
      <circle cy="-4.500" r="2.200" fill="#07090d" />
    </g>
  );
}

function MapArt() {
  return (
    <>
      <path d="M-10 150C60 120 90 170 160 140s110-70 170-50 60 30 90 20" fill="none" style={dimStroke} strokeWidth="14" strokeLinecap="round" />
      <path d="M40-10c20 60-10 90 30 130s40 60 30 100" fill="none" style={softStroke} strokeWidth="10" />
      <path d="M250-10c-10 50 30 80 20 120s-40 60-30 100" fill="none" style={softStroke} strokeWidth="10" />
      <path d="M-10 60c80 10 120-20 200 0s140 30 220 10" fill="none" style={softStroke} strokeWidth="8" />
      <Pin x={92} y={70} />
      <Pin x={150} y={118} c={I} d="d1" />
      <Pin x={214} y={62} d="d2" />
      <Pin x={282} y={104} c={I} d="d3" />
      <Pin x={330} y={56} d="d1" />
      <Pin x={196} y={152} d="d3" />
    </>
  );
}

function PixelsArt() {
  const cells = [];
  const pal = [T, I, "#38bdf8", "#f0abfc", "#fde68a", "#34d399", "#a5b4fc", "#fb7185"];
  let s = 7;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      s = (s * 73 + 41) % 997;
      cells.push(<rect key={`${r}-${c}`} x={226 + c * 15} y={40 + r * 15} width="13" height="13" rx="2.500" style={{ fill: pal[s % pal.length] }} opacity={0.35 + ((s % 7) / 10)} />);
    }
  }
  return (
    <>
      <g transform="translate(58 62)">
        <path d="M0 12a8 8 0 0 1 8-8h22l10 10h32a8 8 0 0 1 8 8v46a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="url(#g-pixels)" opacity="0.9" />
        <path d="M0 26h80v42a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z" fill="#07090d" opacity="0.28" />
      </g>
      <path d="M156 100h48" style={{ stroke: T }} strokeWidth="2.500" strokeLinecap="round" className="flow" />
      <path d="M198 92l9 8-9 8" fill="none" style={{ stroke: T }} strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="218" y="32" width="136" height="136" rx="10" fill="none" style={dimStroke} />
      {cells}
    </>
  );
}

function TabArt() {
  return (
    <>
      <rect x="70" y="30" width="260" height="150" rx="12" fill="#0d1219" style={dimStroke} />
      <path d="M70 42a12 12 0 0 1 12-12h236a12 12 0 0 1 12 12v14H70Z" style={softFill} />
      <circle cx="88" cy="43" r="3.500" fill="#fb7185" /><circle cx="100" cy="43" r="3.500" fill="#fde68a" /><circle cx="112" cy="43" r="3.500" fill="#34d399" />
      <rect x="128" y="35" width="74" height="21" rx="6" fill="#0d1219" />
      <path d="M210 45.500h8M214 41.500v8" stroke="rgba(255,255,255,0.4)" strokeWidth="1.600" strokeLinecap="round" />
      <rect x="140" y="72" width="120" height="92" rx="14" fill="url(#g-tab)" opacity="0.2" />
      <rect x="140" y="72" width="120" height="92" rx="14" fill="none" stroke="url(#g-tab)" strokeWidth="1.500" />
      <path d="M200 142c-16-11-25-20-25-31a13 13 0 0 1 25-5.500A13 13 0 0 1 225 111c0 11-9 20-25 31Z" fill="url(#g-tab)" className="pulse" />
    </>
  );
}

function FaceArt() {
  const c = (x: number, y: number, sx: number, sy: number) => `M${x} ${y + 18 * sy}V${y}H${x + 18 * sx}`;
  return (
    <>
      <ellipse cx="200" cy="100" rx="44" ry="56" fill="url(#g-face)" opacity="0.14" />
      <ellipse cx="200" cy="100" rx="44" ry="56" fill="none" stroke="url(#g-face)" strokeWidth="1.800" />
      <path d="M176 122c8 9 40 9 48 0" fill="none" style={{ stroke: T }} strokeWidth="1.800" strokeLinecap="round" />
      <path d="M200 92v18l-7 3" fill="none" style={dimStroke} strokeWidth="1.800" strokeLinecap="round" />
      {[[182, 86], [218, 86], [200, 113], [176, 122], [224, 122], [200, 44], [160, 100], [240, 100], [200, 156]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" style={{ fill: i < 2 ? T : I }} className={`pulse d${i % 4}`} />
      ))}
      <g fill="none" style={{ stroke: T }} strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round">
        <path d={c(134, 30, 1, 1)} /><path d={c(266, 30, -1, 1)} /><path d={c(134, 170, 1, -1)} /><path d={c(266, 170, -1, -1)} />
      </g>
      <g transform="translate(292 70)">
        <rect width="76" height="24" rx="12" style={{ fill: T, fillOpacity: 0.1, stroke: T, strokeOpacity: 0.4 }} />
        <circle cx="14" cy="12" r="4" style={{ fill: T }} /><rect x="24" y="9" width="40" height="6" rx="3" fill="rgba(255,255,255,0.35)" />
      </g>
      <g transform="translate(32 106)">
        <rect width="76" height="24" rx="12" style={{ ...softFill, ...dimStroke }} />
        <circle cx="14" cy="12" r="4" fill="#fb7185" /><rect x="24" y="9" width="32" height="6" rx="3" fill="rgba(255,255,255,0.25)" />
      </g>
    </>
  );
}

function GlobeArt() {
  return (
    <>
      <circle cx="200" cy="100" r="74" fill="url(#g-globe)" opacity="0.1" />
      <g fill="none" style={dimStroke} strokeWidth="1.200">
        <circle cx="200" cy="100" r="74" />
        <ellipse cx="200" cy="100" rx="74" ry="26" /><ellipse cx="200" cy="100" rx="74" ry="52" />
        <ellipse cx="200" cy="100" rx="26" ry="74" /><ellipse cx="200" cy="100" rx="52" ry="74" />
        <path d="M200 26v148M126 100h148" />
      </g>
      <path d="M158 122C170 60 230 50 250 84" fill="none" stroke="url(#g-globe)" strokeWidth="2.500" strokeLinecap="round" className="flow" />
      <circle cx="158" cy="122" r="5" style={{ fill: I }} /><circle cx="158" cy="122" r="11" style={{ fill: I }} opacity="0.2" className="pulse" />
      <circle cx="250" cy="84" r="5" style={{ fill: T }} /><circle cx="250" cy="84" r="11" style={{ fill: T }} opacity="0.2" className="pulse d2" />
      <circle cx="226" cy="140" r="3" fill="rgba(255,255,255,0.3)" /><circle cx="178" cy="62" r="3" fill="rgba(255,255,255,0.3)" /><circle cx="236" cy="112" r="3" fill="rgba(255,255,255,0.3)" />
    </>
  );
}

function SearchArt() {
  const rows = [
    { y: 44, w: 150, s: 0.92, hot: true },
    { y: 84, w: 120, s: 0.55 },
    { y: 124, w: 136, s: 0.3 },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <g key={i}>
          <rect x="60" y={r.y} width="212" height="32" rx="9" style={r.hot ? { fill: T, fillOpacity: 0.08, stroke: T, strokeOpacity: 0.45 } : { ...softFill, ...dimStroke }} />
          <rect x="74" y={r.y + 9} width={r.w * 0.6} height="5" rx="2.500" fill="rgba(255,255,255,0.4)" />
          <rect x="74" y={r.y + 19} width={r.w} height="4" rx="2" fill="rgba(255,255,255,0.16)" />
          <rect x="284" y={r.y + 12} width="62" height="8" rx="4" style={softFill} />
          <rect x="284" y={r.y + 12} width={62 * r.s} height="8" rx="4" fill={r.hot ? "url(#g-search)" : "rgba(255,255,255,0.3)"} />
        </g>
      ))}
      <g transform="translate(238 118)">
        <circle r="22" fill="#07090d" stroke="url(#g-search)" strokeWidth="3.500" />
        <path d="M16 16l16 16" stroke="url(#g-search)" strokeWidth="5" strokeLinecap="round" />
        <path d="M-9-4a11 11 0 0 1 9-7" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
      </g>
    </>
  );
}

function ChatArt() {
  return (
    <>
      <g>
        <path d="M70 52a12 12 0 0 1 12-12h132a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12H98l-16 14V96a12 12 0 0 1-12-12Z" style={{ ...softFill, ...dimStroke }} />
        <rect x="88" y="56" width="92" height="6" rx="3" fill="rgba(255,255,255,0.4)" /><rect x="88" y="70" width="120" height="5" rx="2.500" fill="rgba(255,255,255,0.18)" />
      </g>
      <g>
        <path d="M330 104a12 12 0 0 0-12-12H196a12 12 0 0 0-12 12v32a12 12 0 0 0 12 12h106l16 14v-14a12 12 0 0 0 12-12Z" fill="url(#g-chat)" opacity="0.92" />
        <rect x="200" y="108" width="84" height="6" rx="3" fill="#07090d" opacity="0.55" /><rect x="200" y="122" width="112" height="5" rx="2.500" fill="#07090d" opacity="0.32" />
      </g>
      <g style={{ fill: T }}>
        <circle cx="92" cy="140" r="4" className="pulse" /><circle cx="108" cy="140" r="4" className="pulse d1" /><circle cx="124" cy="140" r="4" className="pulse d2" />
      </g>
    </>
  );
}

function ShieldArt() {
  return (
    <>
      <g fill="none" style={softStroke} strokeWidth="1.200">
        <circle cx="200" cy="100" r="60" /><circle cx="200" cy="100" r="88" /><circle cx="200" cy="100" r="118" />
      </g>
      <path d="M200 34l52 18v38c0 34-22 60-52 74-30-14-52-40-52-74V52Z" fill="url(#g-shield)" opacity="0.16" />
      <path d="M200 34l52 18v38c0 34-22 60-52 74-30-14-52-40-52-74V52Z" fill="none" stroke="url(#g-shield)" strokeWidth="2.200" strokeLinejoin="round" />
      <rect x="181" y="94" width="38" height="30" rx="6" fill="url(#g-shield)" />
      <path d="M188 94v-8a12 12 0 0 1 24 0v8" fill="none" stroke="url(#g-shield)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="200" cy="107" r="4" fill="#07090d" /><path d="M200 109v7" stroke="#07090d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="112" cy="100" r="4" style={{ fill: T }} className="pulse" /><circle cx="288" cy="100" r="4" style={{ fill: I }} className="pulse d2" /><circle cx="262" cy="38" r="3" style={{ fill: T }} className="pulse d1" />
    </>
  );
}

function CipherArt() {
  const top = "HELLO".split("");
  const bot = "URYYB".split("");
  return (
    <>
      {top.map((ch, i) => {
        const x = 104 + i * 48;
        return (
          <g key={i} fontFamily="var(--font-geist-mono), monospace" fontSize="20" fontWeight="600" textAnchor="middle">
            <rect x={x - 18} y="36" width="36" height="40" rx="9" style={{ ...softFill, ...dimStroke }} />
            <text x={x} y="63" style={{ fill: "var(--text)" }}>{ch}</text>
            <path d={`M${x} 82v30`} style={{ stroke: T }} strokeWidth="2" strokeLinecap="round" className="flow" />
            <path d={`M${x - 5} 108l5 6 5-6`} fill="none" style={{ stroke: T }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x={x - 18} y="122" width="36" height="40" rx="9" style={{ fill: T, fillOpacity: 0.08, stroke: T, strokeOpacity: 0.45 }} />
            <text x={x} y="149" style={{ fill: T }}>{bot[i]}</text>
          </g>
        );
      })}
      <text x="352" y="103" fill="rgba(255,255,255,0.4)" fontFamily="var(--font-geist-mono), monospace" fontSize="12" textAnchor="middle">+13</text>
    </>
  );
}

function BasketArt() {
  return (
    <>
      <circle cx="148" cy="88" r="25" fill="rgba(251,113,133,0.20)" stroke="#fb7185" strokeWidth="1.5" />
      <path d="M148 63c2-8 8-12 14-13" fill="none" style={{ stroke: T }} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="202" cy="84" r="27" fill="rgba(251,191,119,0.18)" stroke="#fbbf77" strokeWidth="1.5" />
      <path d="M202 57c4-6 10-8 15-8" fill="none" style={{ stroke: T }} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M244 92c12-14 32-16 42-6 8 8 4 21-6 29-11 9-28 7-36-2-6-7-5-14 0-21Z" fill="rgba(253,230,138,0.18)" stroke="#fde68a" strokeWidth="1.5" />
      <path d="M102 116h196l-16 54a10 10 0 0 1-10 7H128a10 10 0 0 1-10-7Z" style={{ ...softFill, ...dimStroke }} />
      <path d="M110 138h180M117 156h166" style={dimStroke} strokeWidth="2" />
    </>
  );
}

const arts: Record<Kind, () => React.ReactNode> = {
  map: MapArt,
  pixels: PixelsArt,
  tab: TabArt,
  face: FaceArt,
  globe: GlobeArt,
  search: SearchArt,
  chat: ChatArt,
  shield: ShieldArt,
  cipher: CipherArt,
  basket: BasketArt,
};

export default function ProjectArt({ kind }: { kind: Kind }) {
  const Art = arts[kind];
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${kind} illustration`}>
      <Defs id={kind} />
      <Art />
    </svg>
  );
}
