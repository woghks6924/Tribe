import { parseDateOnly, parseFolioCategory, str } from "@/lib/folio-admin";

const STATUSES = ["TENTATIVE", "CONFIRMED", "DONE", "CANCELLED"] as const;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// 스케줄 등록·수정이 함께 쓰는 입력 검증.
export function parseScheduleInput(body: Record<string, unknown>) {
  const date = parseDateOnly(body.date);
  const title = str(body.title, 120);
  if (!date || !title) return null;
  const time = (v: unknown) => (typeof v === "string" && TIME.test(v) ? v : null);
  return {
    date,
    title,
    startTime: time(body.startTime),
    endTime: time(body.endTime),
    category: parseFolioCategory(body.category),
    client: str(body.client, 120) || null,
    location: str(body.location, 200) || null,
    status: STATUSES.find((s) => s === body.status) ?? "TENTATIVE",
    memo: (typeof body.memo === "string" ? body.memo.slice(0, 2000).trim() : "") || null,
  };
}
