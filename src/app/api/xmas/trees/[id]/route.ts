import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearXmasSession, getCurrentXmasOwner } from "@/lib/auth/xmas-session";
import { GREETING_MAX, cleanLine, isLights, isOrnament, isTopper, isTreeStyle } from "@/lib/xmas/constants";
import { getPhase } from "@/lib/xmas/server";

async function requireOwner(id: string) {
  const session = await getCurrentXmasOwner();
  if (!session || session.sub !== id) {
    return NextResponse.json({ error: "내 트리만 고칠 수 있어요. 이름과 비밀번호로 다시 들어와 주세요." }, { status: 401 });
  }
  return null;
}

// 트리 꾸미기 수정 (주인만)
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await requireOwner(id);
  if (denied) return denied;
  if (getPhase() === "closed") {
    return NextResponse.json({ error: "올해 트리는 문을 닫았어요." }, { status: 410 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const greeting = cleanLine(body.greeting);
  if (greeting.length > GREETING_MAX) {
    return NextResponse.json({ error: `한마디는 ${GREETING_MAX}자 이내로 적어주세요.` }, { status: 400 });
  }
  if (!isTreeStyle(body.style) || !isTopper(body.topper) || !isLights(body.lights) || !isOrnament(body.ornament)) {
    return NextResponse.json({ error: "꾸미기 옵션이 올바르지 않아요." }, { status: 400 });
  }

  const updated = await prisma.xmasTree.updateMany({
    where: { id },
    data: { greeting, style: body.style, topper: body.topper, lights: body.lights, ornament: body.ornament },
  });
  if (updated.count === 0) {
    return NextResponse.json({ error: "트리를 찾을 수 없어요." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

// 트리 삭제 (주인만) — 달린 카드도 함께 지워진다.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await requireOwner(id);
  if (denied) return denied;

  await prisma.xmasTree.deleteMany({ where: { id } });
  await clearXmasSession();
  return NextResponse.json({ ok: true });
}
