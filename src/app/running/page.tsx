import type { Metadata } from "next";
import Link from "next/link";
import { getEffectiveRunningFormStatus, getPublishedRunningForms, normalizeExternalUrl } from "@/lib/running";
import { RunningCalendarButton } from "@/components/running/running-calendar-button";
import { RaceEntryButton } from "@/components/running/race-entry-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "러닝 이벤트 — Tri.be",
  description: "Tri.be와 함께 달릴 러닝 이벤트에 신청하세요.",
};

const CATEGORY_LABEL = { RANDOM_DRAW: "랜덤추첨", FIRST_COME: "선착순" } as const;

function formatApplicationPeriod(startAt: string | null, endAt: string | null): string | null {
  if (!startAt && !endAt) return null;
  const fmt = (iso: string) =>
    new Date(iso).toLocaleString("ko-KR", {
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Seoul",
    });
  if (startAt && endAt) return `신청 ${fmt(startAt)} ~ ${fmt(endAt)}`;
  if (endAt) return `신청 마감 ${fmt(endAt)}`;
  return `신청 시작 ${fmt(startAt!)}`;
}
const STATUS_LABEL = { UPCOMING: "예정", OPEN: "진행중", CLOSED: "마감" } as const;
const STATUS_BADGE = {
  UPCOMING: "bg-white/90 text-ink",
  OPEN: "bg-accent text-accent-ink",
  CLOSED: "bg-black/70 text-white",
} as const;

export default async function RunningEventsPage() {
  const forms = await getPublishedRunningForms();
  // 크리스마스 탭(XmasEntryButton)은 2026 시즌 종료로 내렸다. 다음 시즌에 다시 올릴 때 여기 버튼 줄에 되살린다.

  return (
    <div className="flex flex-col gap-8 px-5 py-10 sm:px-10">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-extrabold tracking-[0.02em] uppercase">Running</h1>
            <p className="text-sm text-ink-muted">Tri.be와 함께 달릴 러닝 이벤트</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <RunningCalendarButton
              events={forms.map((f) => ({ id: f.id, title: f.title, eventDate: f.eventDate }))}
            />
            <RaceEntryButton />
            <Link
              href="/wod-display"
              className="w-fit cursor-pointer border border-line-strong px-3 py-1.5 text-xs tracking-[0.06em] text-ink-muted uppercase hover:border-ink hover:text-ink"
            >
              WOD Display
            </Link>
            <Link
              href="/running/fortune"
              className="w-fit cursor-pointer border border-[#c63d2b] bg-[#c63d2b] px-3 py-1.5 text-xs font-bold tracking-[0.06em] text-white! uppercase transition-colors hover:bg-[#1f1b16]"
            >
              2027 운세
            </Link>
            <Link
              href="/running/sport-type"
              className="w-fit cursor-pointer border border-[#151515] bg-[#ffd21f] px-3 py-1.5 text-xs font-bold tracking-[0.06em] text-[#151515]! uppercase transition-colors hover:bg-[#151515] hover:text-white!"
            >
              운동 유형 테스트
            </Link>
            <Link
              href="/running/resolution"
              className="w-fit cursor-pointer border border-[#2a2420] bg-[#e4402f] px-3 py-1.5 text-xs font-bold tracking-[0.06em] text-white! uppercase transition-colors hover:bg-[#2a2420]"
            >
              새해 다짐 벽
            </Link>
          </div>
        </div>
      </div>

      {forms.length === 0 ? (
        <p className="border border-line px-4 py-8 text-center text-sm text-ink-faint">
          현재 모집 중인 이벤트가 없습니다.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {forms.map((f) => {
            const status = getEffectiveRunningFormStatus(f, f.submissionCount);
            const isPastEvent = new Date(f.eventDate) < new Date();
            return (
              <div key={f.id} className="group flex flex-col overflow-hidden border border-line">
                <Link href={`/running/${f.id}`} className="contents">
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-base-elevated">
                    {f.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={f.thumbnailUrl}
                        alt=""
                        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${isPastEvent ? "grayscale" : ""}`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-ink-faint">
                        TRI.BE
                      </div>
                    )}
                    {isPastEvent && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                        <span className="border border-white/70 px-3 py-1.5 text-xs font-bold tracking-[0.1em] text-white uppercase">
                          지난 세션입니다
                        </span>
                      </div>
                    )}
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] uppercase ${STATUS_BADGE[status]}`}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                    <span className="absolute top-3 right-3 bg-black/60 px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] text-white uppercase">
                      {CATEGORY_LABEL[f.category]}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 px-4 py-4">
                    <span className="font-display text-lg font-extrabold tracking-[0.01em] uppercase">
                      {f.title}
                    </span>
                    <span className="text-xs text-ink-muted">
                      {new Date(f.eventDate).toLocaleString("ko-KR", {
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Asia/Seoul",
                      })}
                    </span>
                    {f.capacity != null && (
                      <span className="text-xs text-ink-faint">정원 {f.capacity}명</span>
                    )}
                    {formatApplicationPeriod(f.applicationStartAt, f.applicationEndAt) && (
                      <span className="text-xs text-ink-faint">
                        {formatApplicationPeriod(f.applicationStartAt, f.applicationEndAt)}
                      </span>
                    )}
                  </div>
                </Link>
                {isPastEvent && f.photoAlbumUrl && (
                  <a
                    href={normalizeExternalUrl(f.photoAlbumUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-t border-line px-4 py-2.5 text-center text-xs font-bold tracking-[0.06em] text-ink-muted uppercase hover:bg-base-elevated hover:text-ink"
                  >
                    세션 사진 다운받기 →
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
