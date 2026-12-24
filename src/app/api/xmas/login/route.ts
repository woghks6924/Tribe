import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { createXmasSession } from "@/lib/auth/xmas-session";
import { cleanLine, isPin } from "@/lib/xmas/constants";

// PIN이 4자리라 무작위 대입에 약하다 — 5번 틀리면 10분 잠근다(/race 로그인과 같은 규칙).
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 10;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = cleanLine(body.name);

  if (!name || !isPin(body.pin)) {
    return NextResponse.json({ error: "이름과 비밀번호 4자리를 입력해주세요." }, { status: 400 });
  }

  const tree = await prisma.xmasTree.findUnique({ where: { name } });
  if (!tree) {
    return NextResponse.json({ error: "이름 또는 비밀번호가 맞지 않아요." }, { status: 401 });
  }

  if (tree.lockedUntil && tree.lockedUntil > new Date()) {
    const remainMin = Math.ceil((tree.lockedUntil.getTime() - Date.now()) / 60000);
    return NextResponse.json(
      { error: `너무 여러 번 틀렸어요. ${remainMin}분 후 다시 시도해주세요.` },
      { status: 423 },
    );
  }

  const valid = await verifyPassword(body.pin, tree.pinHash);
  if (!valid) {
    const nextCount = tree.failedLoginCount + 1;
    const lockedOut = nextCount >= MAX_FAILED_ATTEMPTS;
    await prisma.xmasTree.update({
      where: { id: tree.id },
      data: {
        failedLoginCount: lockedOut ? 0 : nextCount,
        lockedUntil: lockedOut ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000) : null,
      },
    });
    if (lockedOut) {
      return NextResponse.json(
        { error: `너무 여러 번 틀렸어요. ${LOCKOUT_MINUTES}분 후 다시 시도해주세요.` },
        { status: 423 },
      );
    }
    return NextResponse.json({ error: "이름 또는 비밀번호가 맞지 않아요." }, { status: 401 });
  }

  if (tree.failedLoginCount > 0 || tree.lockedUntil) {
    await prisma.xmasTree.update({
      where: { id: tree.id },
      data: { failedLoginCount: 0, lockedUntil: null },
    });
  }

  await createXmasSession({ sub: tree.id, name: tree.name });
  return NextResponse.json({ id: tree.id, name: tree.name });
}
