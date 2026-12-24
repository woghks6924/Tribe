"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FOLIO_CATEGORIES, folioCategoryLabel, type FolioCategoryKey } from "@/lib/folio-shared";

type Status = "TENTATIVE" | "CONFIRMED" | "DONE" | "CANCELLED";
type Schedule = {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  title: string;
  category: FolioCategoryKey | "";
  client: string;
  location: string;
  status: Status;
  memo: string;
};
type Prefill = { inquiryId: string; title: string; category: FolioCategoryKey | ""; client: string; memo: string };
type Draft = Omit<Schedule, "id"> & { id: string | null; inquiryId: string | null };

const STATUS: Record<Status, { label: string; className: string }> = {
  TENTATIVE: { label: "조율 중", className: "border border-dashed border-ink-muted text-ink-muted" },
  CONFIRMED: { label: "확정", className: "bg-ink text-[color:var(--color-base)]" },
  DONE: { label: "촬영 완료", className: "bg-base-elevated text-ink-muted" },
  CANCELLED: { label: "취소", className: "text-ink-faint line-through" },
};
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const field =
  "w-full border border-line-strong bg-transparent px-3 py-2 text-sm outline-none placeholder:text-ink-faint focus:border-ink";

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function ymd(y: number, m: number, d: number) {
  return `${y}-${pad(m + 1)}-${pad(d)}`;
}
// 서버(UTC)와 브라우저가 같은 "오늘"을 쓰도록 항상 한국 시간 기준으로 계산한다.
function todayYmd() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}
function emptyDraft(date: string): Draft {
  return { id: null, inquiryId: null, date, startTime: "", endTime: "", title: "", category: "", client: "", location: "", status: "TENTATIVE", memo: "" };
}

export function FolioScheduleManager({ schedules, prefill }: { schedules: Schedule[]; prefill: Prefill | null }) {
  const router = useRouter();
  const today = todayYmd();
  const [cursor, setCursor] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }));
  // 문의에서 "스케줄에 등록"으로 넘어온 경우: 문의 내용을 채운 새 일정 입력창을 연 채로 시작한다.
  const [draft, setDraft] = useState<Draft | null>(() => (prefill ? { ...emptyDraft(today), ...prefill } : null));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const byDate = useMemo(() => {
    const map = new Map<string, Schedule[]>();
    for (const s of schedules) map.set(s.date, [...(map.get(s.date) ?? []), s]);
    return map;
  }, [schedules]);

  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1).getDay();
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const out: (string | null)[] = Array(first).fill(null);
    for (let d = 1; d <= days; d++) out.push(ymd(cursor.y, cursor.m, d));
    while (out.length % 7) out.push(null);
    return out;
  }, [cursor]);

  const monthPrefix = `${cursor.y}-${pad(cursor.m + 1)}`;
  const monthList = schedules.filter((s) => s.date.startsWith(monthPrefix));
  const upcoming = schedules.filter((s) => s.date >= today && s.status !== "CANCELLED" && s.status !== "DONE").slice(0, 8);

  function shift(delta: number) {
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  }

  async function save() {
    if (!draft) return;
    if (!draft.title.trim() || !draft.date) {
      setError("날짜와 제목을 입력해 주세요.");
      return;
    }
    setSaving(true);
    setError(null);
    const res = await fetch(draft.id ? `/api/admin/folio/schedule/${draft.id}` : "/api/admin/folio/schedule", {
      method: draft.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setSaving(false);
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? "저장하지 못했습니다.");
      return;
    }
    const [y, m] = draft.date.split("-").map(Number);
    setCursor({ y, m: m - 1 });
    setDraft(null);
    // 문의에서 넘어온 주소(?from=)를 지워 새로고침해도 입력창이 다시 뜨지 않게 한다.
    router.replace("/admin/folio/schedule");
    router.refresh();
  }

  async function remove() {
    if (!draft?.id) return;
    if (!window.confirm(`「${draft.title}」 일정을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    const res = await fetch(`/api/admin/folio/schedule/${draft.id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("삭제하지 못했습니다.");
      return;
    }
    setDraft(null);
    router.refresh();
  }

  const timeLabel = (s: Schedule) => (s.startTime ? `${s.startTime}${s.endTime ? `–${s.endTime}` : ""}` : "");

  return (
    <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => shift(-1)} className="cursor-pointer border border-line-strong px-3 py-1.5 text-sm hover:border-ink" aria-label="이전 달">
            ←
          </button>
          <h2 className="min-w-28 text-center text-lg font-extrabold">
            {cursor.y}년 {cursor.m + 1}월
          </h2>
          <button onClick={() => shift(1)} className="cursor-pointer border border-line-strong px-3 py-1.5 text-sm hover:border-ink" aria-label="다음 달">
            →
          </button>
          <button
            onClick={() => setCursor({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 })}
            className="cursor-pointer px-2 py-1.5 text-sm text-ink-muted hover:text-ink"
          >
            오늘
          </button>
          <button
            onClick={() => setDraft(emptyDraft(today.startsWith(monthPrefix) ? today : `${monthPrefix}-01`))}
            className="ml-auto cursor-pointer bg-ink px-4 py-2 text-sm text-[color:var(--color-base)]"
          >
            일정 추가
          </button>
        </div>

        {/* 달력: 넓은 화면 */}
        <div className="hidden grid-cols-7 border-t border-l border-line md:grid">
          {WEEKDAYS.map((w, i) => (
            <div key={w} className={`border-r border-b border-line px-2 py-1.5 text-xs ${i === 0 ? "text-red-400" : "text-ink-muted"}`}>
              {w}
            </div>
          ))}
          {cells.map((date, i) => (
            <div key={i} className="min-h-24 border-r border-b border-line">
              {date && (
                <div className="flex h-full flex-col gap-1 p-1.5">
                  <button
                    onClick={() => setDraft(emptyDraft(date))}
                    className={`w-fit cursor-pointer px-1.5 text-xs hover:underline ${date === today ? "bg-ink font-bold text-[color:var(--color-base)]" : "text-ink-muted"}`}
                    aria-label={`${date} 일정 추가`}
                  >
                    {Number(date.slice(8))}
                  </button>
                  {(byDate.get(date) ?? []).map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setDraft({ ...s, inquiryId: null })}
                      className={`cursor-pointer truncate px-1.5 py-1 text-left text-xs ${STATUS[s.status].className}`}
                      title={`${timeLabel(s)} ${s.title}`}
                    >
                      {s.startTime && <span className="mr-1 tabular-nums">{s.startTime}</span>}
                      {s.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 이번 달 목록: 좁은 화면에서는 달력 대신, 넓은 화면에서는 달력 아래 */}
        <div className="flex flex-col">
          <h3 className="pb-2 text-xs text-ink-muted">{cursor.m + 1}월 일정 {monthList.length}건</h3>
          {monthList.length === 0 && <p className="border border-line px-4 py-5 text-sm text-ink-faint">이 달에 등록된 일정이 없습니다.</p>}
          {monthList.map((s) => (
            <button
              key={s.id}
              onClick={() => setDraft({ ...s, inquiryId: null })}
              className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-1 py-3 text-left text-sm hover:bg-base-elevated"
            >
              <span className="w-24 tabular-nums">
                {Number(s.date.slice(5, 7))}/{Number(s.date.slice(8))} ({WEEKDAYS[new Date(`${s.date}T00:00:00`).getDay()]})
              </span>
              <span className="w-24 text-ink-muted tabular-nums">{timeLabel(s) || "시간 미정"}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{s.title}</span>
              <span className="text-xs text-ink-muted">{s.category ? folioCategoryLabel(s.category) : ""}</span>
              <span className={`px-2 py-0.5 text-xs ${STATUS[s.status].className}`}>{STATUS[s.status].label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex w-full flex-col gap-6 xl:w-96 xl:shrink-0">
        {draft ? (
          <div className="flex flex-col gap-3 border border-ink p-4">
            <h3 className="text-sm font-extrabold">{draft.id ? "일정 수정" : "새 일정"}</h3>
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              제목
              <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="예: OO 웨딩홀 서브스냅" className={field} autoFocus />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="col-span-2 flex flex-col gap-1 text-xs text-ink-muted">
                날짜
                <input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} className={field} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-ink-muted">
                시작
                <input type="time" value={draft.startTime} onChange={(e) => setDraft({ ...draft, startTime: e.target.value })} className={field} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-ink-muted">
                종료
                <input type="time" value={draft.endTime} onChange={(e) => setDraft({ ...draft, endTime: e.target.value })} className={field} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-ink-muted">
                분야
                <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Draft["category"] })} className={`${field} bg-base`}>
                  <option value="">기타</option>
                  {FOLIO_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs text-ink-muted">
                상태
                <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Status })} className={`${field} bg-base`}>
                  {(Object.keys(STATUS) as Status[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS[s].label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              고객
              <input value={draft.client} onChange={(e) => setDraft({ ...draft, client: e.target.value })} className={field} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              장소
              <input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} className={field} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-ink-muted">
              메모
              <textarea value={draft.memo} onChange={(e) => setDraft({ ...draft, memo: e.target.value })} rows={5} className={`${field} resize-y`} />
            </label>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <div className="flex items-center gap-2 pt-1">
              <button onClick={save} disabled={saving} className="cursor-pointer bg-ink px-5 py-2.5 text-sm text-[color:var(--color-base)] disabled:opacity-40">
                {saving ? "저장 중" : draft.id ? "수정 저장" : "일정 등록"}
              </button>
              <button
                onClick={() => {
                  setDraft(null);
                  setError(null);
                }}
                className="cursor-pointer px-3 py-2.5 text-sm text-ink-muted hover:text-ink"
              >
                닫기
              </button>
              {draft.id && (
                <button onClick={remove} className="ml-auto cursor-pointer px-2 py-2.5 text-xs text-ink-faint hover:text-red-400">
                  일정 삭제
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 border border-line p-4">
            <h3 className="text-sm font-extrabold">다가오는 촬영</h3>
            {upcoming.length === 0 && <p className="text-sm text-ink-faint">예정된 촬영이 없습니다. 달력에서 날짜를 눌러 일정을 추가하세요.</p>}
            {upcoming.map((s) => (
              <button key={s.id} onClick={() => setDraft({ ...s, inquiryId: null })} className="flex cursor-pointer flex-col gap-0.5 border-t border-line py-2.5 text-left hover:bg-base-elevated">
                <span className="text-xs text-ink-muted tabular-nums">
                  {s.date} ({WEEKDAYS[new Date(`${s.date}T00:00:00`).getDay()]}) {timeLabel(s)}
                </span>
                <span className="text-sm font-semibold">{s.title}</span>
                <span className="text-xs text-ink-muted">
                  {[STATUS[s.status].label, s.location].filter(Boolean).join(" / ")}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
