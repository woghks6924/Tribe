import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { getCurrentXmasOwner } from "@/lib/auth/xmas-session";
import { isPin } from "@/lib/xmas/constants";
import { forgetCard, getMyCardIds } from "@/lib/xmas/written";

// 카드 비밀번호가 4자리라 무작위 대입에 약하다 — 5번 틀리면 10분 잠근다.
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 10;

// 카드 지우기. 셋 중 하나면 된다.
//  1) 그 트리의 주인  2) 이 브라우저로 단 카드  3) 카드를 달 때 정한 비밀번호
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await prisma.xmasCard.findUnique({ where: { id } });
  if (!card) {
    return NextResponse.json({ error: "카드를 찾을 수 없어요." }, { status: 404 });
  }

  const session = await getCurrentXmasOwner();
  const isOwner = session?.sub === card.treeId;
  const isMine = (await getMyCardIds()).has(id);

  if (!isOwner && !isMine) {
    const body = (await request.json().catch(() => ({}))) as { pin?: unknown };
    if (!card.pinHash) {
      return NextResponse.json({ error: "비밀번호 없이 단 카드예요. 트리 주인에게 떼 달라고 해주세요." }, { status: 403 });
    }
    if (!isPin(body.pin)) {
      return NextResponse.json({ error: "카드 비밀번호 4자리를 입력해주세요." }, { status: 400 });
    }
    if (card.pinLockedUntil && card.pinLockedUntil > new Date()) {
      const remainMin = Math.ceil((card.pinLockedUntil.getTime() - Date.now()) / 60000);
      return NextResponse.json({ error: `너무 여러 번 틀렸어요. ${remainMin}분 후 다시 시도해주세요.` }, { status: 423 });
    }
    const valid = await verifyPassword(body.pin, card.pinHash);
    if (!valid) {
      const nextCount = card.failedPinCount + 1;
      const lockedOut = nextCount >= MAX_FAILED_ATTEMPTS;
      await prisma.xmasCard.update({
        where: { id },
        data: {
          failedPinCount: lockedOut ? 0 : nextCount,
          pinLockedUntil: lockedOut ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000) : null,
        },
      });
      return NextResponse.json(
        { error: lockedOut ? `너무 여러 번 틀렸어요. ${LOCKOUT_MINUTES}분 후 다시 시도해주세요.` : "카드 비밀번호가 맞지 않아요." },
        { status: lockedOut ? 423 : 401 },
      );
    }
  }

  await prisma.xmasCard.deleteMany({ where: { id } });
  await forgetCard(id);
  return NextResponse.json({ ok: true });
}
