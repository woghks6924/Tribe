import { prisma } from "@/lib/prisma";
import { FolioScheduleManager } from "@/components/admin/folio-schedule-manager";
import { folioCategoryLabel } from "@/lib/folio-shared";

export const dynamic = "force-dynamic";

export default async function AdminFolioSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  const [schedules, inquiry] = await Promise.all([
    prisma.folioSchedule.findMany({ orderBy: [{ date: "asc" }, { startTime: "asc" }] }),
    from ? prisma.folioInquiry.findUnique({ where: { id: from } }) : null,
  ]);

  return (
    <div className="flex flex-col gap-8 px-5 py-10 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-sans text-2xl font-extrabold tracking-[0.02em]">작가 포트폴리오 · 스케줄</h1>
        <p className="text-sm text-ink-muted">촬영 일정을 달력으로 관리합니다. 날짜를 누르면 그 날짜로 일정을 추가합니다.</p>
      </div>
      <FolioScheduleManager
        schedules={schedules.map((s) => ({
          id: s.id,
          date: s.date.toISOString().slice(0, 10),
          startTime: s.startTime ?? "",
          endTime: s.endTime ?? "",
          title: s.title,
          category: s.category ?? "",
          client: s.client ?? "",
          location: s.location ?? "",
          status: s.status,
          memo: s.memo ?? "",
        }))}
        prefill={
          inquiry
            ? {
                inquiryId: inquiry.id,
                title: `${folioCategoryLabel(inquiry.category)} 촬영 — ${inquiry.name}`,
                category: inquiry.category ?? "",
                client: inquiry.name,
                memo: [
                  `연락처: ${inquiry.contact}`,
                  inquiry.shootDate ? `희망 날짜: ${inquiry.shootDate}` : "",
                  inquiry.message,
                ]
                  .filter(Boolean)
                  .join("\n"),
              }
            : null
        }
      />
    </div>
  );
}
