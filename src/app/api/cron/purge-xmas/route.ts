import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPhase } from "@/lib/xmas/server";

// 크리스마스 트리는 12/31까지만 보관한다 — 2027-01-01(KST)부터는 트리와 카드를 전부 지운다.
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  if (getPhase(now) !== "closed") {
    return NextResponse.json({ ok: true, purged: false, checkedAt: now.toISOString() });
  }

  // 카드는 onDelete: Cascade로 함께 지워진다.
  const { count } = await prisma.xmasTree.deleteMany({});
  return NextResponse.json({ ok: true, purged: true, treeCount: count, checkedAt: now.toISOString() });
}
