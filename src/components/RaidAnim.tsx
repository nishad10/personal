/**
 * Animated raidz1 explainer for the homelab page. Pure SVG + CSS keyframes
 * (no JS state): data blocks write in stripe by stripe, parity rotates,
 * drive 2 dies, and one block is rebuilt from the survivors.
 * The 4-bit values are real — every parity and the rebuild check out:
 *   A 1010 ⊕ B 0110 = P 1100      C 1100 ⊕ D 1011 = P 0111
 *   E 0101 ⊕ F 1110 = P 1011      B = A ⊕ P = 1010 ⊕ 1100 = 0110
 * Base (no-animation) state is the healthy, fully written array, so the
 * diagram still reads correctly with reduced motion or no CSS animation.
 *
 * Colours come from the theme variables via style props (SVG presentation
 * attributes cannot read var()): teal = data, warn = parity, error = failure.
 */
const T = "var(--teal)";
const TEXT = "var(--text)";
const MUTED = "var(--muted)";
const FAINT = "var(--faint)";
const AMBER = "var(--warn)";
const RED = "var(--error)";
const FONT = "var(--font-geist-sans), system-ui, sans-serif";
const MONO = "var(--font-geist-mono), ui-monospace, monospace";

const DRIVES = [
  { x: 118, name: "Drive 1" },
  { x: 318, name: "Drive 2" },
  { x: 518, name: "Drive 3" },
];
const ROW_Y = [96, 176, 256];
const BLOCK_W = 124;
const BLOCK_H = 62;

type Block = {
  drive: number;
  row: number;
  label: string;
  bits: string;
  parity?: boolean;
};

const BLOCKS: Block[] = [
  { drive: 0, row: 0, label: "A", bits: "1010" },
  { drive: 1, row: 0, label: "B", bits: "0110" },
  { drive: 2, row: 0, label: "P", bits: "1100", parity: true },
  { drive: 0, row: 1, label: "P", bits: "0111", parity: true },
  { drive: 1, row: 1, label: "C", bits: "1100" },
  { drive: 2, row: 1, label: "D", bits: "1011" },
  { drive: 0, row: 2, label: "E", bits: "0101" },
  { drive: 2, row: 2, label: "F", bits: "1110" },
  { drive: 1, row: 2, label: "P", bits: "1011", parity: true },
];

function BlockRect({ b }: { b: Block }) {
  const x = DRIVES[b.drive].x + 13;
  const y = ROW_Y[b.row];
  const cls = [
    "ra-block",
    b.parity ? `ra-parity-${b.row + 1}` : `ra-write-${b.row + 1}`,
    b.drive === 1 ? "ra-d2" : "",
    b.row === 0 && b.label === "A" ? "ra-glow-a" : "",
    b.row === 0 && b.parity ? "ra-glow-p" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const accent = b.parity ? AMBER : T;
  return (
    <g className={cls}>
      <rect x={x} y={y} width={BLOCK_W} height={BLOCK_H} rx="10" style={{ fill: accent, fillOpacity: b.parity ? 0.1 : 0.08, stroke: accent, strokeOpacity: b.parity ? 0.55 : 0.5 }} />
      <text x={x + BLOCK_W / 2} y={y + 26} textAnchor="middle" style={{ fill: accent }} fontFamily={FONT} fontSize="15" fontWeight="600">
        {b.parity ? `P${b.row + 1}` : b.label}
      </text>
      <text x={x + BLOCK_W / 2} y={y + 47} textAnchor="middle" style={{ fill: MUTED }} fontFamily={MONO} fontSize="12.5" letterSpacing="2">
        {b.bits}
      </text>
    </g>
  );
}

export default function RaidAnim() {
  const d2 = DRIVES[1];
  const bX = d2.x + 13;
  const bY = ROW_Y[0];
  return (
    <svg viewBox="0 0 720 408" role="img" aria-label="Animation of raidz1: data blocks A to F are striped across three drives with one rotating parity block per stripe. Drive 2 fails, and block B is rebuilt by XOR-ing A and the parity block." style={{ width: "100%", height: "auto", display: "block" }}>
      {/* stripe labels */}
      {ROW_Y.map((y, i) => (
        <text key={i} x={100} y={y + BLOCK_H / 2 + 4} textAnchor="end" style={{ fill: FAINT }} fontFamily={MONO} fontSize="10.5" letterSpacing="1.2">
          {`STRIPE ${i + 1}`}
        </text>
      ))}

      {/* drives */}
      {DRIVES.map((d, i) => (
        <g key={i}>
          <rect x={d.x} y={64} width={150} height={282} rx="16" style={{ fill: TEXT, fillOpacity: 0.02, stroke: "var(--line)" }} />
          <text x={d.x + 75} y={34} textAnchor="middle" style={{ fill: TEXT }} fontFamily={FONT} fontSize="14.5" fontWeight="600">
            {d.name}
          </text>
          <text x={d.x + 75} y={53} textAnchor="middle" style={{ fill: FAINT }} fontFamily={MONO} fontSize="10.5">
            3 TB
          </text>
        </g>
      ))}

      {/* blocks */}
      {BLOCKS.map((b, i) => (
        <BlockRect key={i} b={b} />
      ))}

      {/* drive 2 failure overlay */}
      <g className="ra-fail" opacity={0}>
        <rect x={d2.x} y={64} width={150} height={282} rx="16" style={{ fill: RED, fillOpacity: 0.05, stroke: RED, strokeOpacity: 0.65 }} />
        <line x1={d2.x + 52} y1={182} x2={d2.x + 98} y2={228} style={{ stroke: RED }} strokeWidth="3.5" strokeLinecap="round" />
        <line x1={d2.x + 98} y1={182} x2={d2.x + 52} y2={228} style={{ stroke: RED }} strokeWidth="3.5" strokeLinecap="round" />
        <text x={d2.x + 75} y={368 - 40} textAnchor="middle" style={{ fill: RED }} fontFamily={MONO} fontSize="11" letterSpacing="1.5">
          DRIVE FAILED
        </text>
      </g>

      {/* rebuilt B ghost */}
      <g className="ra-rebuilt" opacity={0}>
        <rect x={bX} y={bY} width={BLOCK_W} height={BLOCK_H} rx="10" style={{ fill: T, fillOpacity: 0.14, stroke: T }} strokeWidth="1.6" strokeDasharray="6 5" />
        <text x={bX + BLOCK_W / 2} y={bY + 26} textAnchor="middle" style={{ fill: T }} fontFamily={FONT} fontSize="15" fontWeight="600">
          B
        </text>
        <text x={bX + BLOCK_W / 2} y={bY + 47} textAnchor="middle" style={{ fill: TEXT }} fontFamily={MONO} fontSize="12.5" letterSpacing="2">
          0110
        </text>
      </g>

      {/* rebuild equation */}
      <text className="ra-eq" opacity={0} x={360} y={372} textAnchor="middle" style={{ fill: TEXT }} fontFamily={MONO} fontSize="13.5">
        B = A ⊕ P1 = 1010 ⊕ 1100 = 0110
      </text>

      {/* captions */}
      <text className="ra-cap ra-cap-1" x={360} y={398} textAnchor="middle" style={{ fill: MUTED }} fontFamily={FONT} fontSize="13.5">
        Data is split into blocks and striped across all three drives
      </text>
      <text className="ra-cap ra-cap-2" opacity={0} x={360} y={398} textAnchor="middle" style={{ fill: MUTED }} fontFamily={FONT} fontSize="13.5">
        Every stripe adds one parity block, P = A ⊕ B — and it rotates
      </text>
      <text className="ra-cap ra-cap-3" opacity={0} x={360} y={398} textAnchor="middle" style={{ fill: MUTED }} fontFamily={FONT} fontSize="13.5">
        Drive 2 dies. Every block on it is missing — and nothing is lost
      </text>
      <text className="ra-cap ra-cap-4" opacity={0} x={360} y={398} textAnchor="middle" style={{ fill: MUTED }} fontFamily={FONT} fontSize="13.5">
        B is rebuilt from its stripe&rsquo;s survivors — the same trick rebuilds the rest
      </text>
    </svg>
  );
}
