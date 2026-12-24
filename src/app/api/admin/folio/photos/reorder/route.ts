import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

// 한 분야의 사진 id를 원하는 순서대로 받아 sortOrder를 다시 매긴다.
export async function POST(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { ids } = (await request.json()) as { ids?: unknown };
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
    return NextResponse.json({ error: "순서 정보가 올바르지 않습니다." }, { status: 400 });
  }
  await prisma.$transaction(
    (ids as string[]).map((id, i) => prisma.folioPhoto.update({ where: { id }, data: { sortOrder: i + 1 } })),
  );
  return NextResponse.json({ ok: true });
}
