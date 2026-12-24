import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { hashPassword } from "@/lib/auth/password";

// 비밀번호를 잊은 사람용 — 관리자가 0000으로 되돌려 주고, 본인이 다시 들어오게 한다(/race와 같은 방식).
const DEFAULT_RESET_PIN = "0000";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { resetPin?: boolean };
  if (!body.resetPin) {
    return NextResponse.json({ error: "바꿀 내용이 없어요." }, { status: 400 });
  }

  const updated = await prisma.xmasTree.updateMany({
    where: { id },
    data: { pinHash: await hashPassword(DEFAULT_RESET_PIN), failedLoginCount: 0, lockedUntil: null },
  });
  if (updated.count === 0) {
    return NextResponse.json({ error: "트리를 찾을 수 없어요." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, resetPinTo: DEFAULT_RESET_PIN });
}

// 트리 삭제 — 달린 카드도 함께 지워진다.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  await prisma.xmasTree.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
