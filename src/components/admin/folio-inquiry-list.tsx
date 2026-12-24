"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { folioCategoryLabel, type FolioCategoryKey } from "@/lib/folio-shared";

type Status = "NEW" | "REPLIED" | "BOOKED" | "CLOSED";
type Inquiry = {
  id: string;
  category: FolioCategoryKey | null;
  name: string;
  contact: string;
  shootDate: string | null;
  message: string;
  channel: string;
  status: Status;
  createdAt: string;
};

const STATUS_LABEL: Record<Status, string> = { NEW: "새 문의", REPLIED: "답변함", BOOKED: "예약됨", CLOSED: "종료" };

export function FolioInquiryList({ inquiries }: { inquiries: Inquiry[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function setStatus(id: string, status: Status) {
    setError(null);
    const res = await fetch(`/api/admin/folio/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) setError("상태를 바꾸지 못했습니다.");
    router.refresh();
  }

  async function remove(inquiry: Inquiry) {
    if (!window.confirm(`${inquiry.name} 님의 문의를 삭제할까요? 되돌릴 수 없습니다.`)) return;
    const res = await fetch(`/api/admin/folio/inquiries/${inquiry.id}`, { method: "DELETE" });
    if (!res.ok) setError("삭제하지 못했습니다.");
    router.refresh();
  }

  if (inquiries.length === 0) {
    return <p className="border border-line px-4 py-6 text-sm text-ink-faint">아직 들어온 문의가 없습니다.</p>;
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      {error && <p className="text-sm text-red-400">{error}</p>}
      {inquiries.map((q) => {
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q.contact);
        return (
          <div key={q.id} className={`flex flex-col gap-3 border p-4 ${q.status === "NEW" ? "border-ink" : "border-line"}`}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
              <span className="text-sm font-semibold text-ink">{q.name}</span>
              <span>{folioCategoryLabel(q.category)}</span>
              {q.channel && <span>{q.channel === "dm" ? "DM으로 보내기 선택" : "메일로 보내기 선택"}</span>}
              <span className="ml-auto">{new Date(q.createdAt).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })}</span>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-ink-muted">연락처</dt>
              <dd className="break-all">
                {isEmail ? (
                  <a href={`mailto:${q.contact}`} className="underline underline-offset-4">
                    {q.contact}
                  </a>
                ) : (
                  q.contact
                )}
              </dd>
              {q.shootDate && (
                <>
                  <dt className="text-ink-muted">희망 날짜</dt>
                  <dd>{q.shootDate}</dd>
                </>
              )}
            </dl>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{q.message}</p>
            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3 text-xs">
              <select
                value={q.status}
                onChange={(e) => setStatus(q.id, e.target.value as Status)}
                className="border border-line-strong bg-base px-3 py-2 text-sm outline-none"
                aria-label="문의 상태"
              >
                {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              <Link href={`/admin/folio/schedule?from=${q.id}`} className="border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-[color:var(--color-base)]">
                스케줄에 등록
              </Link>
              <button onClick={() => remove(q)} className="ml-auto cursor-pointer px-2 py-1 text-ink-faint hover:text-red-400">
                삭제
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
