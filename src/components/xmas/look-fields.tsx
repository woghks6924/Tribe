"use client";

import {
  GREETING_MAX,
  LIGHTS,
  ORNAMENTS,
  TOPPERS,
  TREE_STYLES,
  type Lights,
  type OrnamentKind,
  type Topper,
  type TreeStyle,
} from "@/lib/xmas/constants";
import { FieldLabel } from "@/components/xmas/modal";
import { OrnamentIcon } from "@/components/xmas/ornament";
import { TreeArt } from "@/components/xmas/tree-art";

export type LookDraft = {
  style: TreeStyle;
  topper: Topper;
  lights: Lights;
  ornament: OrnamentKind;
  greeting: string;
};

const STYLE_SWATCH: Record<TreeStyle, string> = {
  pine: "linear-gradient(#2f7d62,#0f3a2c)",
  snow: "linear-gradient(#f6f8f6,#aebfba)",
  noir: "linear-gradient(#2a2c31,#0d0e10)",
  berry: "linear-gradient(#b3303d,#4c0f19)",
};
const LIGHT_SWATCH: Record<Lights, string> = {
  warm: "linear-gradient(90deg,#ffd58a,#ffe7b8)",
  multi: "linear-gradient(90deg,#ff5a4d,#ffd166,#4fd1b5,#7aa7ff)",
  ice: "linear-gradient(90deg,#bfe6ff,#fff)",
  neon: "linear-gradient(90deg,#ff4fa3,#4fffd0,#f6ff5c)",
};

function Chip({
  active,
  onClick,
  children,
  label,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-xs font-bold tracking-[0.08em] transition-colors ${
        active ? "border-(--x-ink) bg-(--x-ink)/10 text-(--x-ink)" : "border-(--x-line) text-(--x-muted) hover:border-(--x-muted)"
      }`}
    >
      {children}
    </button>
  );
}

export function OrnamentPicker({ value, onChange }: { value: OrnamentKind; onChange: (v: OrnamentKind) => void }) {
  return (
    <div className="grid grid-cols-6 gap-1.5">
      {ORNAMENTS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          aria-label={o.label}
          title={o.label}
          className={`flex aspect-square cursor-pointer items-center justify-center border transition-all ${
            value === o.value
              ? "scale-105 border-(--x-ink) bg-(--x-ink)/12"
              : "border-(--x-line) hover:border-(--x-muted)"
          }`}
        >
          <OrnamentIcon kind={o.value} size={30} />
        </button>
      ))}
    </div>
  );
}

// 트리 꾸미기 입력(만들기·수정 공용) + 실시간 미리보기.
export function LookFields({ draft, onChange }: { draft: LookDraft; onChange: (next: LookDraft) => void }) {
  const set = <K extends keyof LookDraft>(key: K, value: LookDraft[K]) => onChange({ ...draft, [key]: value });

  return (
    <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
      <div className="mx-auto w-36 sm:w-full">
        <TreeArt
          look={draft}
          ornaments={[
            { id: "p1", kind: draft.ornament },
            { id: "p2", kind: "ball-gold" },
            { id: "p3", kind: "star" },
            { id: "p4", kind: "ball-red" },
            { id: "p5", kind: "candy" },
            { id: "p6", kind: "ball-teal" },
          ]}
          className="xmas-sway h-auto w-full"
        />
      </div>
      <div className="flex flex-col gap-4">
        <div>
          <FieldLabel>트리</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {TREE_STYLES.map((o) => (
              <Chip key={o.value} active={draft.style === o.value} onClick={() => set("style", o.value)} label={o.label}>
                <span className="h-4 w-4 rounded-full border border-white/20" style={{ background: STYLE_SWATCH[o.value] }} />
                {o.label}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <FieldLabel>전구</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {LIGHTS.map((o) => (
              <Chip key={o.value} active={draft.lights === o.value} onClick={() => set("lights", o.value)} label={o.label}>
                <span className="h-2 w-6 rounded-full" style={{ background: LIGHT_SWATCH[o.value] }} />
                {o.label}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <FieldLabel>꼭대기</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {TOPPERS.map((o) => (
              <Chip key={o.value} active={draft.topper === o.value} onClick={() => set("topper", o.value)} label={o.label}>
                {o.label}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <FieldLabel>크루 트리에 걸 내 오너먼트</FieldLabel>
          <OrnamentPicker value={draft.ornament} onChange={(v) => set("ornament", v)} />
        </div>
        <label className="block">
          <FieldLabel>
            한마디 (선택) · {draft.greeting.length}/{GREETING_MAX}
          </FieldLabel>
          <input
            className="xmas-input"
            value={draft.greeting}
            maxLength={GREETING_MAX}
            onChange={(e) => set("greeting", e.target.value)}
            placeholder="올해도 같이 달려줘서 고마워요"
          />
        </label>
      </div>
    </div>
  );
}
