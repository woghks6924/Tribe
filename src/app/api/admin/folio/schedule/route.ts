import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { parseScheduleInput } from "@/lib/folio-schedule-input";

export async function POST(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = (await request.json()) as Record<string, unknown>;
  const data = parseScheduleInput(body);
  if (!data) return NextResponse.json({ error: "날짜와 제목을 입력해 주세요." }, { status: 400 });

  const inquiryId = typeof body.inquiryId === "string" && body.inquiryId ? body.inquiryId : null;
  const schedule = await prisma.folioSchedule.create({ data: { ...data, inquiryId } });

  // 문의에서 바로 등록한 일정이면 그 문의를 "예약됨"으로 바꿔 둔다.
  if (inquiryId) {
    await prisma.folioInquiry.updateMany({ where: { id: inquiryId }, data: { status: "BOOKED" } });
  }
  return NextResponse.json(schedule);
}
