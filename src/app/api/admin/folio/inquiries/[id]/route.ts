import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

const STATUSES = ["NEW", "REPLIED", "BOOKED", "CLOSED"] as const;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = (await request.json()) as { status?: string };
  const status = STATUSES.find((s) => s === body.status);
  if (!status) return NextResponse.json({ error: "상태 값이 올바르지 않습니다." }, { status: 400 });

  const inquiry = await prisma.folioInquiry.update({ where: { id }, data: { status } });
  return NextResponse.json(inquiry);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  await prisma.folioInquiry.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
