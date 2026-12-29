/**
 * Homelab system diagrams. Hand-drawn SVG so they match the site theme and stay
 * sharp at any size. Public page: keep labels generic (no addresses or names).
 *
 * Colours come from the theme variables (via style props, the pattern
 * BlackHole.tsx uses — SVG presentation attributes cannot read var()), so the
 * diagrams re-skin with the rest of the site in both themes.
 */
import { guests } from "@content/homelab";

const T = "var(--teal)";
const I = "var(--indigo)";
const TEXT = "var(--text)";
const MUTED = "var(--muted)";
const FONT = "var(--font-geist-sans), system-ui, sans-serif";
const MONO = "var(--font-geist-mono), ui-monospace, monospace";

type Tone = "plain" | "teal" | "indigo";
const tones: Record<Tone, { fill: string; fillOpacity: number; stroke: string; strokeOpacity: number; title: string }> = {
  plain: { fill: TEXT, fillOpacity: 0.04, stroke: TEXT, strokeOpacity: 0.16, title: TEXT },
  teal: { fill: T, fillOpacity: 0.08, stroke: T, strokeOpacity: 0.5, title: T },
  indigo: { fill: I, fillOpacity: 0.1, stroke: I, strokeOpacity: 0.55, title: I },
};

function Box({ x, y, w, h = 54, title, sub, tone = "plain" }: { x: number; y: number; w: number; h?: number; title: string; sub?: string; tone?: Tone }) {
  const t = tones[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="11" style={{ fill: t.fill, fillOpacity: t.fillOpacity, stroke: t.stroke, strokeOpacity: t.strokeOpacity }} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 3 : h / 2 + 5)} textAnchor="middle" style={{ fill: t.title }} fontFamily={FONT} fontSize={title.length > 12 && w < 120 ? 12.5 : 14} fontWeight="600">{title}</text>
      {sub ? <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" style={{ fill: MUTED }} fontFamily={FONT} fontSize="11.500">{sub}</text> : null}
    </g>
  );
}

function Zone({ x, y, w, h, label, tone = "plain" }: { x: number; y: number; w: number; h: number; label: string; tone?: Tone }) {
  const c = tone === "teal" ? { stroke: T, strokeOpacity: 0.35 } : tone === "indigo" ? { stroke: I, strokeOpacity: 0.4 } : { stroke: TEXT, strokeOpacity: 0.14 };
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="16" style={{ fill: TEXT, fillOpacity: 0.015, ...c }} strokeDasharray="5 6" />
      <text x={x + 16} y={y + 23} style={{ fill: tone === "plain" ? MUTED : tones[tone].title }} fontFamily={MONO} fontSize="11" letterSpacing="1.200">{label.toUpperCase()}</text>
    </g>
  );
}

function Arrow({ d, color = T, label, lx, ly, flow = true }: { d: string; color?: string; label?: string; lx?: number; ly?: number; flow?: boolean }) {
  const id = color === T ? "ah-t" : color === I ? "ah-i" : "ah-m";
  return (
    <g>
      <path d={d} fill="none" style={{ stroke: color }} strokeWidth="1.800" strokeLinecap="round" markerEnd={`url(#${id})`} className={flow ? "flow" : undefined} />
      {label ? <text x={lx} y={ly} textAnchor="middle" style={{ fill: MUTED }} fontFamily={MONO} fontSize="10.500">{label}</text> : null}
    </g>
  );
}

function Markers() {
  const m = (id: string, c: string) => (
    <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M1 1.500 8.500 5 1 8.500Z" style={{ fill: c }} />
    </marker>
  );
  return <defs>{m("ah-t", T)}{m("ah-i", I)}{m("ah-m", MUTED)}</defs>;
}

function Svg({ h, label, children }: { h: number; label: string; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 760 ${h}`} role="img" aria-label={label}>
      <Markers />
      {children}
    </svg>
  );
}

export function NetworkDiagram() {
  return (
    <Svg h={380} label="Network diagram: devices away from home reach the homelab over a private Tailscale network; devices at home use the home network, with Pi-hole filtering DNS.">
      <Zone x={20} y={20} w={210} h={340} label="Away from home" tone="indigo" />
      <Box x={36} y={80} w={84} h={58} title="Phone" sub="apps" />
      <Box x={130} y={80} w={84} h={58} title="Laptop" sub="browser" />
      <Box x={45} y={240} w={160} h={64} title="Tailscale" sub="private, encrypted network" tone="indigo" />
      <Arrow d="M78 138c0 50 24 60 30 96" color={I} />
      <Arrow d="M172 138c0 50-24 60-30 96" color={I} />

      <Zone x={260} y={20} w={480} h={340} label="Home network" tone="teal" />
      <Box x={285} y={70} w={150} title="Home devices" sub="TV, phones, computers" />
      <Box x={285} y={165} w={150} title="Pi-hole" sub="DNS ad blocking" tone="teal" />
      <Arrow d="M360 124v35" label="DNS lookups" lx={404} ly={146} />

      <rect x={470} y={56} width={248} height={286} rx="14" style={{ fill: T, fillOpacity: 0.04, stroke: T, strokeOpacity: 0.4 }} />
      <text x={594} y={82} textAnchor="middle" style={{ fill: T }} fontFamily={FONT} fontSize="14" fontWeight="600">Proxmox server</text>
      <Box x={488} y={96} w={212} h={44} title="Plex · Immich · MeTube" />
      <Box x={488} y={148} w={212} h={44} title="Home Assistant" />
      <Box x={488} y={200} w={212} h={44} title="Grafana dashboards" />
      <Box x={488} y={252} w={212} h={44} title="Local AI" />
      <text x={594} y={322} textAnchor="middle" style={{ fill: MUTED }} fontFamily={MONO} fontSize="10.500">each in its own container or VM</text>

      <Arrow d="M435 97h29" label="" />
      <Arrow d="M205 272h80c40 0 60-20 100-20h79" color={I} label="same services, from anywhere" lx={352} ly={322} />
    </Svg>
  );
}

/**
 * The service containers shown in the guest diagram, in display order.
 * Identity comes from `guests` in content/homelab.ts (so the diagram and
 * the page's guest list cannot drift apart); only the one-line captions
 * and FileServer's friendlier display name are diagram-specific. Home
 * Assistant gets its own VM zone above, and the networking container is
 * not a service box, so neither appears here.
 */
const GUEST_BOXES: { id: string; title?: string; sub: string }[] = [
  { id: "CT 601", sub: "media" },
  { id: "CT 603", sub: "photos" },
  { id: "CT 902", sub: "video downloads" },
  { id: "CT 501", title: "File share", sub: "network folders" },
  { id: "CT 503", sub: "metrics" },
  { id: "CT 702", sub: "assistant" },
  { id: "CT 701", sub: "model server" },
  { id: "CT 703", sub: "RL training" },
];

export function GuestDiagram() {
  const cts = GUEST_BOXES.map((b) => [b.title ?? guests.find((g) => g.id === b.id)?.name ?? b.id, b.sub] as const);
  return (
    <Svg h={400} label="Guest layout: one Proxmox host runs Home Assistant in a virtual machine and the other services in Linux containers; the GPU is passed through to the container that runs the language model.">
      <rect x={20} y={20} width={720} height={360} rx="18" style={{ fill: TEXT, fillOpacity: 0.015, stroke: "var(--line)" }} />
      <text x={40} y={48} style={{ fill: TEXT }} fontFamily={FONT} fontSize="15" fontWeight="600">Proxmox VE host</text>
      <text x={720} y={48} textAnchor="end" style={{ fill: MUTED }} fontFamily={MONO} fontSize="11">i3-8100 · 32 GB · single node</text>

      <Zone x={40} y={66} w={170} h={196} label="Virtual machine" tone="indigo" />
      <Box x={56} y={104} w={138} h={64} title="Home Assistant" sub="full OS, own kernel" tone="indigo" />
      <text x={125} y={200} textAnchor="middle" style={{ fill: MUTED }} fontFamily={FONT} fontSize="11.500">
        <tspan x={125} dy="0">Runs as a VM so it gets</tspan>
        <tspan x={125} dy="16">its own add-ons and</tspan>
        <tspan x={125} dy="16">supervised updates.</tspan>
      </text>

      <Zone x={230} y={66} w={490} h={196} label="Linux containers" tone="teal" />
      {cts.map(([t, s], i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const ai = i >= 5;
        return <Box key={t} x={246 + col * 116} y={104 + row * 72} w={108} h={58} title={t} sub={s} tone={ai ? "teal" : "plain"} />;
      })}

      <Box x={40} y={300} w={210} h={58} title="NVMe SSD" sub="guest system disks" />
      <Box x={275} y={300} w={210} h={58} title="ZFS pool" sub="media and bulk data" />
      <Box x={510} y={300} w={210} h={58} title="RTX 5060 Ti" sub="passed through for local AI" tone="teal" />
      <Arrow d="M532 300V240" label="" />
    </Svg>
  );
}

function Disk({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <path d={`M${x} ${y + 10}v44c0 5.500 15.700 10 35 10s35-4.500 35-10V${y + 10}`} style={{ fill: T, fillOpacity: 0.07, stroke: T, strokeOpacity: 0.5 }} />
      <ellipse cx={x + 35} cy={y + 10} rx="35" ry="10" style={{ fill: T, fillOpacity: 0.16, stroke: T, strokeOpacity: 0.5 }} />
      <text x={x + 35} y={y + 46} textAnchor="middle" style={{ fill: TEXT }} fontFamily={MONO} fontSize="12" fontWeight="600">{label}</text>
    </g>
  );
}

export function StorageDiagram() {
  return (
    <Svg h={390} label="Storage layout: a fast NVMe tier holds the system and guest disks; a ZFS raidz1 pool of three 3 TB drives holds media and bulk data.">
      <Zone x={20} y={20} w={330} h={350} label="Fast tier · NVMe SSD" tone="indigo" />
      <Box x={44} y={62} w={282} title="Proxmox system" sub="boot and hypervisor" />
      <Box x={44} y={130} w={282} h={64} title="Thin-provisioned pool" sub="system disks for every container and VM" tone="indigo" />
      <Box x={44} y={208} w={134} title="Snapshots" sub="before upgrades" />
      <Box x={192} y={208} w={134} title="Scheduled trim" sub="reclaims free space" />
      <Box x={44} y={288} w={282} title="Hourly space check" sub="alerts before the pool fills" />

      <Zone x={410} y={20} w={330} h={350} label="Bulk tier · ZFS raidz1" tone="teal" />
      <Disk x={440} y={56} label="3 TB" />
      <Disk x={540} y={56} label="3 TB" />
      <Disk x={640} y={56} label="3 TB" />
      <text x={575} y={146} textAnchor="middle" style={{ fill: MUTED }} fontFamily={FONT} fontSize="11.500">one drive of parity: any single drive can fail</text>
      <Box x={434} y={162} w={134} title="Media" sub="movies, shows, music" />
      <Box x={582} y={162} w={134} title="Bulk data" sub="shared folders" />
      <Box x={434} y={230} w={282} title="Checksums" sub="every block is verified when read" tone="teal" />
      <Box x={434} y={298} w={282} title="Monthly scrub" sub="finds and repairs silent corruption" />
    </Svg>
  );
}

export function AiDiagram() {
  return (
    <Svg h={330} label="Local AI flow: Home Assistant and Hermes send requests to a llama.cpp server, which runs an open-weight model on the RTX 5060 Ti. Everything stays on the home server.">
      <Zone x={20} y={20} w={720} h={290} label="Stays on the home server" tone="teal" />
      <Box x={44} y={70} w={170} h={64} title="Home Assistant" sub="assistant and automations" />
      <Box x={44} y={196} w={170} h={64} title="Hermes" sub="chat with tools" />

      <Box x={300} y={124} w={170} h={82} title="llama.cpp server" sub="OpenAI-style API" tone="teal" />
      <Arrow d="M214 102c40 0 40 46 80 50" label="prompt" lx={262} ly={98} />
      <Arrow d="M214 228c40 0 40-46 80-50" label="prompt + tools" lx={268} ly={258} />

      <Box x={546} y={62} w={170} h={64} title="Open-weight model" sub="quantized, 64K context" tone="indigo" />
      <Box x={546} y={204} w={170} h={64} title="RTX 5060 Ti" sub="16 GB of video memory" tone="indigo" />
      <Arrow d="M470 150c36 0 36-52 70-56" color={I} label="loads" lx={500} ly={98} />
      <Arrow d="M470 180c36 0 36 52 70 56" color={I} label="runs on" lx={500} ly={246} />
    </Svg>
  );
}
