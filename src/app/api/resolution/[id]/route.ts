import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { getCurrentAdmin } from "@/lib/auth/admin-session";
import { TEXT_MAX, cleanLine, isPin } from "@/lib/resolution/constants";

// 비밀번호가 4자리라 무작위 대입에 약하다 — 5번 틀리면 10분 잠근다.
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 10;

// 비밀번호를 확인한다. 통과하면 null, 아니면 돌려줄 응답.
async function checkPin(id: string, pin: unknown): Promise<NextResponse | null> {
  const note = await prisma.resolutionNote.findUnique({
    where: { id },
    select: { pinHash: true, failedPinCount: true, pinLockedUntil: true },
  });
  if (!note) return NextResponse.json({ error: "낙서를 찾을 수 없어요." }, { status: 404 });
  // 관리자는 비밀번호 없이 지울 수 있다(부적절한 낙서 정리용).
  if (await getCurrentAdmin()) return null;
  if (!isPin(pin)) return NextResponse.json({ error: "비밀번호 4자리를 입력해주세요." }, { status: 400 });
  if (note.pinLockedUntil && note.pinLockedUntil > new Date()) {
    const remainMin = Math.ceil((note.pinLockedUntil.getTime() - Date.now()) / 60000);
    return NextResponse.json({ error: `너무 여러 번 틀렸어요. ${remainMin}분 후 다시 시도해주세요.` }, { status: 423 });
  }
  if (await verifyPassword(pin, note.pinHash)) {
    if (note.failedPinCount > 0) {
      await prisma.resolutionNote.update({ where: { id }, data: { failedPinCount: 0, pinLockedUntil: null } });
    }
    return null;
  }
  const nextCount = note.failedPinCount + 1;
  const lockedOut = nextCount >= MAX_FAILED_ATTEMPTS;
  await prisma.resolutionNote.update({
    where: { id },
    data: {
      failedPinCount: lockedOut ? 0 : nextCount,
      pinLockedUntil: lockedOut ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000) : null,
    },
  });
  return NextResponse.json(
    { error: lockedOut ? `너무 여러 번 틀렸어요. ${LOCKOUT_MINUTES}분 후 다시 시도해주세요.` : "비밀번호가 맞지 않아요." },
    { status: lockedOut ? 423 : 401 },
  );
}

// 다짐 고치기 — 글만 바꾼다(자리와 모양은 그대로).
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { pin?: unknown; text?: unknown };
  const text = cleanLine(body.text);
  if (!text) return NextResponse.json({ error: "다짐을 적어주세요." }, { status: 400 });
  if (text.length > TEXT_MAX) {
    return NextResponse.json({ error: `다짐은 ${TEXT_MAX}자 이내로 적어주세요.` }, { status: 400 });
  }
  const denied = await checkPin(id, body.pin);
  if (denied) return denied;
  await prisma.resolutionNote.update({ where: { id }, data: { text } });
  return NextResponse.json({ ok: true, text });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { pin?: unknown };
  const denied = await checkPin(id, body.pin);
  if (denied) return denied;
  await prisma.resolutionNote.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
