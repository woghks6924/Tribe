"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FOLIO_CATEGORIES, type FolioCategoryKey } from "@/lib/folio-shared";

type Layout = "CARDS" | "TABLE" | "LIST" | "NOTES";
type Row = { name: string; price: string; originalPrice: string; details: string };
type Section = {
  id: string;
  category: FolioCategoryKey;
  tab: string;
  heading: string;
  note: string;
  layout: Layout;
  active: boolean;
  rows: Row[];
};

const LAYOUTS: { key: Layout; label: string; help: string }[] = [
  { key: "CARDS", label: "패키지 카드", help: "이름·가격·구성을 카드로 나란히. 상세에 「보정본: 20장」처럼 적으면 항목과 값으로 나뉩니다." },
  { key: "TABLE", label: "단가표", help: "상세에 「2시간(기본): 200,000원」처럼 적은 줄이 표의 열이 됩니다. 모든 줄에 같은 항목 이름을 쓰세요." },
  { key: "LIST", label: "옵션 목록", help: "이름과 금액을 한 줄씩. 상세는 이름 아래 작은 설명으로 표시됩니다." },
  { key: "NOTES", label: "안내 문구", help: "이름 칸에 적은 문장이 글머리표 목록으로 표시됩니다." },
];

const field =
  "w-full border border-line-strong bg-transparent px-3 py-2 text-sm outline-none placeholder:text-ink-faint focus:border-ink";

export function FolioPricingManager({ sections }: { sections: Section[] }) {
  const router = useRouter();
  const [category, setCategory] = useState<FolioCategoryKey>("WEDDING");
  const [error, setError] = useState<string | null>(null);
  const list = useMemo(() => sections.filter((s) => s.category === category), [sections, category]);

  async function addSection() {
    setError(null);
    const res = await fetch("/api/admin/folio/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category }),
    });
    if (!res.ok) setError("구역을 추가하지 못했습니다.");
    router.refresh();
  }

  async function move(index: number, dir: -1 | 1) {
    const to = index + dir;
    if (to < 0 || to >= list.length) return;
    // 같은 분야 안에서만 자리를 바꾸고, 다른 분야 구역의 상대 순서는 그대로 둔다.
    const ids = sections.map((s) => s.id);
    const a = ids.indexOf(list[index].id);
    const b = ids.indexOf(list[to].id);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    const res = await fetch("/api/admin/folio/pricing/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) setError("순서를 바꾸지 못했습니다.");
    router.refresh();
  }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {FOLIO_CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className={`cursor-pointer border px-4 py-2 text-sm ${
              category === c.key ? "border-ink bg-ink text-[color:var(--color-base)]" : "border-line-strong text-ink-muted hover:text-ink"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}

      {list.map((s, i) => (
        <SectionEditor
          key={s.id}
          section={s}
          canUp={i > 0}
          canDown={i < list.length - 1}
          onMove={(d) => move(i, d)}
          onChanged={() => router.refresh()}
        />
      ))}
      {list.length === 0 && <p className="border border-line px-4 py-6 text-sm text-ink-faint">이 분야의 가격표가 없습니다. 아래에서 구역을 추가하세요.</p>}

      <button onClick={addSection} className="w-fit cursor-pointer border border-ink px-5 py-2.5 text-sm hover:bg-ink hover:text-[color:var(--color-base)]">
        구역 추가
      </button>
    </div>
  );
}

function SectionEditor({
  section,
  canUp,
  canDown,
  onMove,
  onChanged,
}: {
  section: Section;
  canUp: boolean;
  canDown: boolean;
  onMove: (dir: -1 | 1) => void;
  onChanged: () => void;
}) {
  const [draft, setDraft] = useState<Section>(section);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(section);
  const layout = LAYOUTS.find((l) => l.key === draft.layout)!;
  const showPrice = draft.layout !== "NOTES";
  const showOriginal = draft.layout === "CARDS";
  const showDetails = draft.layout !== "NOTES";

  function setRow(i: number, patch: Partial<Row>) {
    setDraft((d) => ({ ...d, rows: d.rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) }));
  }
  function moveRow(i: number, dir: -1 | 1) {
    setDraft((d) => {
      const rows = [...d.rows];
      const to = i + dir;
      if (to < 0 || to >= rows.length) return d;
      [rows[i], rows[to]] = [rows[to], rows[i]];
      return { ...d, rows };
    });
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    // 서버가 저장하는 모양(앞뒤 공백 제거, 이름 없는 항목 제외)과 화면을 맞춰 둔다.
    const clean: Section = {
      ...draft,
      heading: draft.heading.trim(),
      tab: draft.tab.trim(),
      note: draft.note.trim(),
      rows: draft.rows
        .map((r) => ({ name: r.name.trim(), price: r.price.trim(), originalPrice: r.originalPrice.trim(), details: r.details.trim() }))
        .filter((r) => r.name),
    };
    setDraft(clean);
    const res = await fetch(`/api/admin/folio/pricing/${section.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clean),
    });
    setSaving(false);
    if (!res.ok) {
      setMessage((await res.json().catch(() => ({}))).error ?? "저장하지 못했습니다.");
      return;
    }
    setMessage("저장했습니다.");
    onChanged();
  }

  async function remove() {
    if (!window.confirm(`「${section.heading}」 구역을 삭제할까요? 안의 항목도 모두 지워집니다.`)) return;
    await fetch(`/api/admin/folio/pricing/${section.id}`, { method: "DELETE" });
    onChanged();
  }

  return (
    <div className={`flex flex-col gap-4 border p-4 md:p-5 ${dirty ? "border-ink" : "border-line"}`}>
      <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          제목
          <input value={draft.heading} onChange={(e) => setDraft({ ...draft, heading: e.target.value })} className={field} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          탭 (비우면 모든 탭에 표시)
          <input value={draft.tab} onChange={(e) => setDraft({ ...draft, tab: e.target.value })} placeholder="예: 서브스냅" className={field} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          표시 형태
          <select value={draft.layout} onChange={(e) => setDraft({ ...draft, layout: e.target.value as Layout })} className={`${field} bg-base`}>
            {LAYOUTS.map((l) => (
              <option key={l.key} value={l.key}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-xs text-ink-faint">{layout.help}</p>
      <label className="flex flex-col gap-1 text-xs text-ink-muted">
        제목 아래 설명 (선택)
        <input value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} className={field} />
      </label>

      <div className="flex flex-col gap-3">
        {draft.rows.map((r, i) => (
          <div key={i} className="flex flex-col gap-2 border border-line p-3">
            <div className={`grid gap-2 ${showPrice ? (showOriginal ? "md:grid-cols-[2fr_1fr_1fr]" : "md:grid-cols-[2fr_1fr]") : ""}`}>
              <input value={r.name} onChange={(e) => setRow(i, { name: e.target.value })} placeholder={draft.layout === "NOTES" ? "안내 문장" : "이름"} className={field} />
              {showPrice && <input value={r.price} onChange={(e) => setRow(i, { price: e.target.value })} placeholder="가격 (예: 300,000원)" className={field} />}
              {showOriginal && (
                <input value={r.originalPrice} onChange={(e) => setRow(i, { originalPrice: e.target.value })} placeholder="할인 전 가격 (선택)" className={field} />
              )}
            </div>
            {showDetails && (
              <textarea
                value={r.details}
                onChange={(e) => setRow(i, { details: e.target.value })}
                rows={Math.max(2, r.details.split("\n").length)}
                placeholder={draft.layout === "LIST" ? "설명 (선택)" : "한 줄에 하나씩 — 항목: 값"}
                className={`${field} resize-y`}
              />
            )}
            <div className="flex items-center gap-1 text-xs text-ink-muted">
              <button onClick={() => moveRow(i, -1)} disabled={i === 0} className="cursor-pointer px-2 py-1 hover:text-ink disabled:opacity-30">
                ↑ 위로
              </button>
              <button onClick={() => moveRow(i, 1)} disabled={i === draft.rows.length - 1} className="cursor-pointer px-2 py-1 hover:text-ink disabled:opacity-30">
                ↓ 아래로
              </button>
              <button
                onClick={() => setDraft((d) => ({ ...d, rows: d.rows.filter((_, j) => j !== i) }))}
                className="ml-auto cursor-pointer px-2 py-1 text-ink-faint hover:text-red-400"
              >
                항목 삭제
              </button>
            </div>
          </div>
        ))}
        <button
          onClick={() => setDraft((d) => ({ ...d, rows: [...d.rows, { name: "", price: "", originalPrice: "", details: "" }] }))}
          className="w-fit cursor-pointer border border-line-strong px-4 py-2 text-xs text-ink-muted hover:text-ink"
        >
          항목 추가
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4 text-xs">
        <button
          onClick={save}
          disabled={saving || !dirty}
          className="cursor-pointer bg-ink px-5 py-2.5 text-sm text-[color:var(--color-base)] disabled:opacity-30"
        >
          {saving ? "저장 중" : "이 구역 저장"}
        </button>
        {dirty && <span className="text-ink">저장하지 않은 변경이 있습니다.</span>}
        {!dirty && message && <span className="text-ink-muted">{message}</span>}
        {dirty && message && <span className="text-red-400">{message}</span>}
        <label className="flex cursor-pointer items-center gap-1.5 text-ink-muted">
          <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
          사이트에 공개
        </label>
        <div className="ml-auto flex items-center gap-1 text-ink-muted">
          <button onClick={() => onMove(-1)} disabled={!canUp || dirty} className="cursor-pointer px-2 py-1 hover:text-ink disabled:opacity-30">
            ↑ 구역 위로
          </button>
          <button onClick={() => onMove(1)} disabled={!canDown || dirty} className="cursor-pointer px-2 py-1 hover:text-ink disabled:opacity-30">
            ↓ 구역 아래로
          </button>
          <button onClick={remove} className="cursor-pointer px-2 py-1 text-ink-faint hover:text-red-400">
            구역 삭제
          </button>
        </div>
      </div>
    </div>
  );
}
