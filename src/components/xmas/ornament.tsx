import type { OrnamentKind, Topper } from "@/lib/xmas/constants";

const GOLD = "#f0b84a";
const RED = "#e8442e";
const TEAL = "#3fa796";
const CREAM = "#f4f1e8";
const OUTLINE = "rgba(0,0,0,0.35)";

function Ball({ color }: { color: string }) {
  return (
    <>
      <rect x={-2.6} y={-11} width={5.2} height={4} rx={1} fill={GOLD} stroke={OUTLINE} strokeWidth={0.6} />
      <circle cx={0} cy={2} r={9} fill={color} stroke={OUTLINE} strokeWidth={0.6} />
      <path d="M-6.2 0.5a6.6 6.6 0 0 1 5-5.2" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.6} strokeLinecap="round" />
    </>
  );
}

const STAR_D = "M0-11 2.9-3.6 10.5-3.4 4.6 1.6 6.5 9 0 4.8-6.5 9-4.6 1.6-10.5-3.4-2.9-3.6Z";
const HEART_D = "M0 9.5C-13.5 1.2-9-10.2 0-3.6 9-10.2 13.5 1.2 0 9.5Z";
const BOLT_D = "M2.5-11-7 1.5h5.2L-3.5 11 7-2.5H1.5Z";

function Flake({ color }: { color: string }) {
  return (
    <g stroke={color} strokeWidth={1.7} strokeLinecap="round" fill="none">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0-10V10M0-6.2-2.8-9M0-6.2 2.8-9M0 6.2-2.8 9M0 6.2 2.8 9" />
        </g>
      ))}
    </g>
  );
}

// 24x24 상자(중심 0,0)에 맞춘 오너먼트 그림. <svg> 안의 <g>에 넣어 쓴다.
export function OrnamentShape({ kind }: { kind: OrnamentKind }) {
  switch (kind) {
    case "ball-red":
      return <Ball color={RED} />;
    case "ball-gold":
      return <Ball color={GOLD} />;
    case "ball-teal":
      return <Ball color={TEAL} />;
    case "star":
      return <path d={STAR_D} fill={GOLD} stroke={OUTLINE} strokeWidth={0.6} strokeLinejoin="round" />;
    case "heart":
      return (
        <>
          <path d={HEART_D} fill={RED} stroke={OUTLINE} strokeWidth={0.6} />
          <path d="M-6.4-2.2a3.4 3.4 0 0 1 3-2.6" fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.4} strokeLinecap="round" />
        </>
      );
    case "flake":
      return (
        <>
          <circle r={11} fill="#16303a" stroke={OUTLINE} strokeWidth={0.6} />
          <g transform="scale(0.78)">
            <Flake color="#dff3ff" />
          </g>
        </>
      );
    case "shoe":
      return (
        <>
          <path
            d="M-10.5 5V-3.2c0-1.4 1-2.3 2.3-2.3h2.4c.9 0 1.5.4 2 1.2 1.2 2 3 3.2 5.6 3.8l5 1.2c2.3.6 3.7 2 3.7 4.3Z"
            fill={RED}
            stroke={OUTLINE}
            strokeWidth={0.6}
          />
          <path d="M-11 5h22.6v1.6c0 1-.8 1.8-1.8 1.8H-9.2c-1 0-1.8-.8-1.8-1.8Z" fill={CREAM} stroke={OUTLINE} strokeWidth={0.6} />
          <path d="M-2.6-2.6-.4-4.4M-.4-1.2 1.8-3M2-.2 4-1.9" stroke={CREAM} strokeWidth={1.3} strokeLinecap="round" />
          <path d="M-10.5 1.2c3 .2 5.6 1.4 7.6 3.8" fill="none" stroke={GOLD} strokeWidth={1.4} strokeLinecap="round" />
        </>
      );
    case "medal":
      return (
        <>
          <path d="M-7-11h5l3.4 8.2-4 1.8Z" fill={RED} stroke={OUTLINE} strokeWidth={0.6} />
          <path d="M7-11H2l-3.4 8.2 4 1.8Z" fill={TEAL} stroke={OUTLINE} strokeWidth={0.6} />
          <circle cx={0} cy={4} r={7} fill={GOLD} stroke={OUTLINE} strokeWidth={0.6} />
          <circle cx={0} cy={4} r={4.2} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} />
        </>
      );
    case "sock":
      return (
        <>
          <path
            d="M-5-7.5h9V2c0 1.3.5 2.2 1.6 3.1 2.6 2 2.2 5.4-.9 6.2-3 .8-6.6-.4-8.4-3C-5 6.400-5 4.300-5 2Z"
            fill={RED}
            stroke={OUTLINE}
            strokeWidth={0.6}
          />
          <rect x={-6.2} y={-11} width={11.4} height={4.6} rx={1.4} fill={CREAM} stroke={OUTLINE} strokeWidth={0.6} />
          <path d="M-5-1.400h9" stroke={CREAM} strokeWidth={1.6} />
        </>
      );
    case "candy":
      return (
        <>
          <path d="M4 10.5V-4a5.2 5.2 0 0 0-10.4 0v1.5" fill="none" stroke={OUTLINE} strokeWidth={5.4} strokeLinecap="round" />
          <path d="M4 10.5V-4a5.2 5.2 0 0 0-10.4 0v1.5" fill="none" stroke={CREAM} strokeWidth={4.2} strokeLinecap="round" />
          <path d="M4 10.5V-4a5.2 5.2 0 0 0-10.4 0v1.5" fill="none" stroke={RED} strokeWidth={4.2} strokeDasharray="2.6 3.4" />
        </>
      );
    case "bell":
      return (
        <>
          <circle cx={0} cy={9} r={2.4} fill={RED} stroke={OUTLINE} strokeWidth={0.6} />
          <path d="M0-8.5c4.6 0 6.8 3.6 6.8 8.6v2.6l2.4 3.6H-9.2l2.4-3.6V.1c0-5 2.200-8.600 6.800-8.600Z" fill={GOLD} stroke={OUTLINE} strokeWidth={0.6} />
          <path d="M-3.8-3.400a4.600 4.600 0 0 1 2.600-2.400" fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.4} strokeLinecap="round" />
          <circle cx={0} cy={-9.4} r={1.9} fill={RED} stroke={OUTLINE} strokeWidth={0.6} />
        </>
      );
    case "gift":
      return (
        <>
          <rect x={-8} y={-2.5} width={16} height={12} rx={1} fill={TEAL} stroke={OUTLINE} strokeWidth={0.6} />
          <rect x={-9.5} y={-6} width={19} height={4.6} rx={1} fill="#57c2b0" stroke={OUTLINE} strokeWidth={0.6} />
          <rect x={-1.8} y={-6} width={3.6} height={15.5} fill={GOLD} />
          <path d="M0-6c-2-4.600-6.600-4.200-5.400-1.600.6 1.200 3 1.600 5.400 1.600Zm0 0c2-4.600 6.600-4.200 5.400-1.600C4.800-6.400 2.400-6 0-6Z" fill={GOLD} stroke={OUTLINE} strokeWidth={0.6} />
        </>
      );
  }
}

export function OrnamentIcon({ kind, size = 28 }: { kind: OrnamentKind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-13 -13 26 26" aria-hidden>
      <OrnamentShape kind={kind} />
    </svg>
  );
}

// 트리 꼭대기 장식. 중심 0,0 기준.
export function TopperShape({ kind }: { kind: Topper }) {
  switch (kind) {
    case "star":
      return <path d={STAR_D} fill={GOLD} stroke="rgba(0,0,0,0.25)" strokeWidth={0.4} strokeLinejoin="round" />;
    case "heart":
      return <path d={HEART_D} fill={RED} stroke="rgba(0,0,0,0.25)" strokeWidth={0.4} />;
    case "bolt":
      return <path d={BOLT_D} fill={GOLD} stroke="rgba(0,0,0,0.25)" strokeWidth={0.4} strokeLinejoin="round" />;
    case "flake":
      return <Flake color="#eaf7ff" />;
  }
}

export const TOPPER_GLOW: Record<Topper, string> = {
  star: GOLD,
  heart: RED,
  bolt: GOLD,
  flake: "#bfe6ff",
};
