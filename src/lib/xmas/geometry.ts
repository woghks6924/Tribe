// 트리 그림의 좌표계(viewBox 0 0 400 540)와 오너먼트 자리, 전구 위치를 계산한다.
// 순수 계산이라 서버(자리 수 제한)와 클라이언트(그리기)가 같이 쓴다.

export const TREE_VIEW = { w: 400, h: 540 };
const CX = 200;

export const TIERS = [
  { top: 62, bot: 192, w: 82 },
  { top: 132, bot: 292, w: 118 },
  { top: 218, bot: 388, w: 148 },
  { top: 304, bot: 474, w: 174 },
] as const;

export function tierPath(t: { top: number; bot: number; w: number }): string {
  const h = t.bot - t.top;
  const n = Math.max(3, Math.round((t.w * 2) / 44));
  const seg = (t.w * 2) / n;
  let d = `M${CX} ${t.top} C${CX - t.w * 0.16} ${t.top + h * 0.46} ${CX - t.w * 0.6} ${t.top + h * 0.8} ${CX - t.w} ${t.bot}`;
  for (let i = 0; i < n; i++) {
    const x0 = CX - t.w + seg * i;
    d += ` Q${x0 + seg / 2} ${t.bot + 15} ${x0 + seg} ${t.bot}`;
  }
  d += ` C${CX + t.w * 0.6} ${t.top + h * 0.8} ${CX + t.w * 0.16} ${t.top + h * 0.46} ${CX} ${t.top}Z`;
  return d;
}

// y 높이에서 트리 실루엣의 반폭(대략). 옆선이 살짝 오목해서 지수로 근사한다.
function halfWidthAt(y: number): number {
  let m = 0;
  for (const t of TIERS) {
    if (y < t.top || y > t.bot) continue;
    const r = (y - t.top) / (t.bot - t.top);
    m = Math.max(m, t.w * Math.pow(r, 1.25));
  }
  return m;
}

export type Point = { x: number; y: number };

// Math.pow 결과가 서버(Node)와 브라우저에서 끝자리가 달라 하이드레이션이 어긋나므로 좌표는 소수 한 자리로 맞춘다.
const r1 = (n: number) => Math.round(n * 10) / 10;

// 오너먼트 자리 — 위에서 아래로 줄을 늘려가며 배치.
const ROWS: { y: number; n: number }[] = [
  { y: 122, n: 1 },
  { y: 160, n: 2 },
  { y: 204, n: 3 },
  { y: 244, n: 4 },
  { y: 290, n: 4 },
  { y: 330, n: 6 },
  { y: 374, n: 6 },
  { y: 414, n: 8 },
  { y: 452, n: 9 },
];

function buildSlots(): Point[] {
  const out: Point[] = [];
  ROWS.forEach((row, ri) => {
    const hw = Math.max(0, halfWidthAt(row.y) - 24);
    for (let i = 0; i < row.n; i++) {
      const r = row.n === 1 ? 0.5 : i / (row.n - 1);
      const jitterY = ((i * 7 + ri * 3) % 5) * 2.4 - 4.8;
      out.push({ x: Math.round(CX - hw + r * hw * 2), y: Math.round(row.y + jitterY) });
    }
  });
  return out;
}

const RAW_SLOTS = buildSlots();

// 카드가 달리는 순서 — 위·아래·좌·우가 고르게 차도록 고정된 순서로 섞는다.
function buildOrder(n: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  let seed = 20261225;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

export const SLOTS: Point[] = buildOrder(RAW_SLOTS.length).map((i) => RAW_SLOTS[i]);
export const TREE_SLOTS = SLOTS.length;

// 전구 줄 — 단마다 비스듬히 늘어진 줄 하나.
export type Garland = { d: string; bulbs: Point[] };

function buildGarlands(): Garland[] {
  return TIERS.map((t, i) => {
    const yHigh = t.bot - 56;
    const yLow = t.bot - 20;
    const leftFirst = i % 2 === 0;
    const y0 = leftFirst ? yHigh : yLow;
    const y1 = leftFirst ? yLow : yHigh;
    const x0 = r1(CX - (halfWidthAt(y0) - 4));
    const x1 = r1(CX + (halfWidthAt(y1) - 4));
    const cx = CX;
    const cy = Math.max(y0, y1) + 14;
    const count = 4 + i * 2;
    const bulbs: Point[] = [];
    for (let k = 0; k < count; k++) {
      const u = (k + 0.5) / count;
      const a = (1 - u) * (1 - u);
      const b = 2 * (1 - u) * u;
      const c = u * u;
      bulbs.push({ x: r1(a * x0 + b * cx + c * x1), y: r1(a * y0 + b * cy + c * y1 + 3) });
    }
    return { d: `M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`, bulbs };
  });
}

export const GARLANDS: Garland[] = buildGarlands();
export const BULB_COUNT = GARLANDS.reduce((s, g) => s + g.bulbs.length, 0);
