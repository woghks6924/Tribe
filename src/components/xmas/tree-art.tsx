"use client";

import { useId } from "react";
import type { Lights, OrnamentKind, TreeLook, TreeStyle } from "@/lib/xmas/constants";
import { BULB_COUNT, GARLANDS, SLOTS, TIERS, TREE_VIEW, tierPath } from "@/lib/xmas/geometry";
import { OrnamentShape, TOPPER_GLOW, TopperShape } from "@/components/xmas/ornament";

const STYLE_COLORS: Record<TreeStyle, { top: string; bottom: string; edge: string; trunk: string; wire: string }> = {
  pine: { top: "#2f7d62", bottom: "#0f3a2c", edge: "rgba(190,255,225,0.16)", trunk: "#5a3b26", wire: "rgba(0,0,0,0.45)" },
  snow: { top: "#f6f8f6", bottom: "#aebfba", edge: "rgba(255,255,255,0.7)", trunk: "#6b5a4a", wire: "rgba(40,60,60,0.4)" },
  noir: { top: "#2a2c31", bottom: "#0d0e10", edge: "rgba(240,241,238,0.38)", trunk: "#2a2c31", wire: "rgba(240,241,238,0.3)" },
  berry: { top: "#b3303d", bottom: "#4c0f19", edge: "rgba(255,200,205,0.2)", trunk: "#3d2418", wire: "rgba(0,0,0,0.45)" },
};

const LIGHT_COLORS: Record<Lights, string[]> = {
  warm: ["#ffd58a", "#ffe7b8"],
  multi: ["#ff5a4d", "#ffd166", "#4fd1b5", "#7aa7ff"],
  ice: ["#bfe6ff", "#ffffff"],
  neon: ["#ff4fa3", "#4fffd0", "#f6ff5c"],
};

// 전구를 켜는 순서 — 아래 단부터 위로 올라가며 켜진다.
const BULBS = [...GARLANDS].reverse().flatMap((g) => g.bulbs);

export type TreeOrnament = { id: string; kind: OrnamentKind; label?: string };

type Props = {
  look: TreeLook;
  ornaments?: TreeOrnament[];
  onOrnamentClick?: (id: string) => void;
  // 0~1 — 켜진 전구 비율과 보이는 오너먼트 비율(스크롤 연출용). 기본은 전부.
  lit?: number;
  shown?: number;
  // 처음 그려질 때 오너먼트가 톡 떨어져 달리는 연출
  animateIn?: boolean;
  // 방금 달린 오너먼트 강조
  highlightId?: string | null;
  className?: string;
  title?: string;
};

export function TreeArt({
  look,
  ornaments = [],
  onOrnamentClick,
  lit = 1,
  shown = 1,
  animateIn = false,
  highlightId = null,
  className,
  title,
}: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = STYLE_COLORS[look.style];
  const palette = LIGHT_COLORS[look.lights];
  const litCount = Math.round(BULB_COUNT * Math.min(1, Math.max(0, lit)));
  const visible = ornaments.slice(0, SLOTS.length);
  const shownCount = Math.ceil(visible.length * Math.min(1, Math.max(0, shown)));
  const glow = TOPPER_GLOW[look.topper];
  const topperOn = lit > 0.02;

  return (
    <svg
      viewBox={`0 0 ${TREE_VIEW.w} ${TREE_VIEW.h}`}
      className={className}
      role="img"
      aria-label={title ?? "크리스마스 트리"}
    >
      <defs>
        <linearGradient id={`${uid}-tier`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.top} />
          <stop offset="1" stopColor={c.bottom} />
        </linearGradient>
        <radialGradient id={`${uid}-ground`}>
          <stop offset="0" stopColor={palette[0]} stopOpacity="0.32" />
          <stop offset="1" stopColor={palette[0]} stopOpacity="0" />
        </radialGradient>
        {palette.map((color, i) => (
          <radialGradient key={color} id={`${uid}-b${i}`}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.22" stopColor={color} />
            <stop offset="0.38" stopColor={color} stopOpacity="0.45" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id={`${uid}-top`}>
          <stop offset="0" stopColor={glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 바닥에 번지는 불빛 */}
      <ellipse
        cx={200}
        cy={506}
        rx={190}
        ry={26}
        fill={`url(#${uid}-ground)`}
        style={{ opacity: 0.25 + 0.75 * Math.min(1, lit), transition: "opacity 600ms ease" }}
      />
      <rect x={186} y={470} width={28} height={38} rx={3} fill={c.trunk} />

      {/* 단 — 아래부터 그려서 위 단이 겹치게 */}
      {[...TIERS].reverse().map((t) => (
        <g key={t.top}>
          <path d={tierPath(t)} fill={`url(#${uid}-tier)`} />
          <path d={tierPath(t)} fill="none" stroke={c.edge} strokeWidth={1.2} />
        </g>
      ))}

      {/* 전구 줄 */}
      {GARLANDS.map((g, gi) => (
        <path key={gi} d={g.d} fill="none" stroke={c.wire} strokeWidth={1} />
      ))}
      {BULBS.map((b, i) => {
        const on = i < litCount;
        return (
          <circle
            key={i}
            cx={b.x}
            cy={b.y}
            r={12}
            fill={`url(#${uid}-b${i % palette.length})`}
            className={on ? "xmas-bulb xmas-bulb-on" : "xmas-bulb"}
            style={{ animationDelay: `${(i * 137) % 1900}ms` }}
          />
        );
      })}

      {/* 꼭대기 */}
      <g style={{ opacity: topperOn ? 1 : 0.35, transition: "opacity 600ms ease" }}>
        <circle cx={200} cy={50} r={46} fill={`url(#${uid}-top)`} className="xmas-topper-glow" />
        <g transform="translate(200 50) scale(2.3)">
          <TopperShape kind={look.topper} />
        </g>
      </g>

      {/* 오너먼트 */}
      {visible.map((o, i) => {
        const p = SLOTS[i];
        const isShown = i < shownCount;
        const clickable = Boolean(onOrnamentClick);
        return (
          <g key={o.id} transform={`translate(${p.x} ${p.y})`}>
            <g
              className={[
                "xmas-orn",
                isShown ? "xmas-orn-on" : "",
                animateIn ? "xmas-orn-drop" : "",
                highlightId === o.id ? "xmas-orn-new" : "",
                clickable ? "xmas-orn-click" : "",
              ].join(" ")}
              style={{ animationDelay: animateIn ? `${200 + i * 45}ms` : undefined }}
              role={clickable ? "button" : undefined}
              tabIndex={clickable && isShown ? 0 : undefined}
              aria-label={o.label}
              onClick={clickable ? () => onOrnamentClick?.(o.id) : undefined}
              onKeyDown={
                clickable
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onOrnamentClick?.(o.id);
                      }
                    }
                  : undefined
              }
            >
              {/* 손가락으로 누르기 쉽게 투명한 누름 영역을 넓힌다 */}
              {clickable && <circle r={17} fill="transparent" />}
              <g transform="scale(1.12)">
                <OrnamentShape kind={o.kind} />
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
