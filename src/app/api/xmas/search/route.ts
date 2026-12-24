import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanLine } from "@/lib/xmas/constants";
import { getPhase } from "@/lib/xmas/server";

const MIN_QUERY = 2;
const MAX_RESULTS = 8;

// 이름으로 트리 찾기. 전체 목록이 통째로 드러나지 않게 두 글자 이상일 때만, 몇 개만 돌려준다.
export async function GET(request: Request) {
  if (getPhase() === "closed") return NextResponse.json({ trees: [] });

  const q = cleanLine(new URL(request.url).searchParams.get("q")).slice(0, 20);
  if (Array.from(q).length < MIN_QUERY) return NextResponse.json({ trees: [] });

  const rows = await prisma.xmasTree.findMany({
    where: { name: { contains: q, mode: "insensitive" } },
    select: { id: true, name: true, style: true, topper: true, lights: true, _count: { select: { cards: true } } },
    take: 30,
  });

  // 정확히 같은 이름 → 그 글자로 시작하는 이름 → 나머지 순
  const lower = q.toLowerCase();
  const rank = (name: string) => {
    const n = name.toLowerCase();
    return n === lower ? 0 : n.startsWith(lower) ? 1 : 2;
  };
  const trees = rows
    .sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, "ko"))
    .slice(0, MAX_RESULTS)
    .map((t) => ({ id: t.id, name: t.name, style: t.style, topper: t.topper, lights: t.lights, cardCount: t._count.cards }));

  return NextResponse.json({ trees });
}
