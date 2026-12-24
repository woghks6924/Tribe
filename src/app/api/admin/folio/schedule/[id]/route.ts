import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { parseScheduleInput } from "@/lib/folio-schedule-input";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const data = parseScheduleInput((await request.json()) as Record<string, unknown>);
  if (!data) return NextResponse.json({ error: "날짜와 제목을 입력해 주세요." }, { status: 400 });

  const schedule = await prisma.folioSchedule.update({ where: { id }, data });
  return NextResponse.json(schedule);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  await prisma.folioSchedule.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
