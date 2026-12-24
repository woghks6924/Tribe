import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { parseFolioCategory, str } from "@/lib/folio-admin";

export async function POST(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = (await request.json()) as Record<string, unknown>;
  const category = parseFolioCategory(body.category);
  const imageUrl = str(body.imageUrl, 1000);
  const width = Number(body.width);
  const height = Number(body.height);
  if (!category || !imageUrl || !(width > 0) || !(height > 0)) {
    return NextResponse.json({ error: "분야, 사진, 사진 크기 정보가 필요합니다." }, { status: 400 });
  }

  const max = await prisma.folioPhoto.aggregate({ where: { category }, _max: { sortOrder: true } });
  const photo = await prisma.folioPhoto.create({
    data: {
      category,
      imageUrl,
      width: Math.round(width),
      height: Math.round(height),
      album: str(body.album, 60),
      title: str(body.title, 120),
      sortOrder: (max._max.sortOrder ?? 0) + 1,
    },
  });
  return NextResponse.json(photo);
}
