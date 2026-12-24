import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { str } from "@/lib/folio-admin";

const LAYOUTS = ["CARDS", "TABLE", "LIST", "NOTES"] as const;

// 구역 하나를 통째로 저장한다: 구역 정보를 고치고, 줄은 전부 지운 뒤 받은 순서대로 다시 만든다.
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = (await request.json()) as Record<string, unknown>;
  const heading = str(body.heading, 120);
  const layout = LAYOUTS.find((l) => l === body.layout);
  if (!heading || !layout) {
    return NextResponse.json({ error: "제목과 표시 형태가 필요합니다." }, { status: 400 });
  }
  const rows = (Array.isArray(body.rows) ? body.rows : [])
    .map((r) => r as Record<string, unknown>)
    .map((r) => ({
      name: str(r.name, 200),
      price: str(r.price, 120),
      originalPrice: str(r.originalPrice, 120),
      details: typeof r.details === "string" ? r.details.slice(0, 1500).trim() : "",
    }))
    .filter((r) => r.name);

  const [section] = await prisma.$transaction([
    prisma.folioPriceSection.update({
      where: { id },
      data: {
        heading,
        layout,
        tab: str(body.tab, 40),
        note: str(body.note, 600),
        active: body.active !== false,
      },
    }),
    prisma.folioPriceRow.deleteMany({ where: { sectionId: id } }),
    prisma.folioPriceRow.createMany({
      data: rows.map((r, i) => ({ ...r, sectionId: id, sortOrder: i + 1 })),
    }),
  ]);
  return NextResponse.json(section);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  await prisma.folioPriceSection.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
