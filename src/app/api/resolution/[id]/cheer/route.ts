import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 응원 누르기 — 로그인이 없어서 한 사람 한 번은 브라우저(화면 쪽 기록)로만 막는다.
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const updated = await prisma.resolutionNote
    .update({ where: { id }, data: { cheers: { increment: 1 } }, select: { cheers: true } })
    .catch(() => null);
  if (!updated) return NextResponse.json({ error: "낙서를 찾을 수 없어요." }, { status: 404 });
  return NextResponse.json({ cheers: updated.cheers });
}
