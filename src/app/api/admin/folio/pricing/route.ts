import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { parseFolioCategory, str } from "@/lib/folio-admin";

export async function POST(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = (await request.json()) as Record<string, unknown>;
  const category = parseFolioCategory(body.category);
  if (!category) return NextResponse.json({ error: "분야를 선택해 주세요." }, { status: 400 });

  const max = await prisma.folioPriceSection.aggregate({ _max: { sortOrder: true } });
  const section = await prisma.folioPriceSection.create({
    data: {
      category,
      heading: str(body.heading, 120) || "새 가격표",
      tab: str(body.tab, 40),
      layout: "CARDS",
      sortOrder: (max._max.sortOrder ?? 0) + 1,
    },
    include: { rows: true },
  });
  return NextResponse.json(section);
}
