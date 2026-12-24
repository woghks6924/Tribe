import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentXmasOwner } from "@/lib/auth/xmas-session";

// 카드 떼기 — 그 트리의 주인만 할 수 있다.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentXmasOwner();
  if (!session) {
    return NextResponse.json({ error: "내 트리에 들어온 뒤에 뗄 수 있어요." }, { status: 401 });
  }

  const { id } = await params;
  const deleted = await prisma.xmasCard.deleteMany({ where: { id, treeId: session.sub } });
  if (deleted.count === 0) {
    return NextResponse.json({ error: "카드를 찾을 수 없어요." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
