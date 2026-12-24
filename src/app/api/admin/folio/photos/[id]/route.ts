import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { str } from "@/lib/folio-admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = (await request.json()) as Record<string, unknown>;
  const photo = await prisma.folioPhoto.update({
    where: { id },
    data: {
      ...(body.album !== undefined && { album: str(body.album, 60) }),
      ...(body.title !== undefined && { title: str(body.title, 120) }),
      ...(typeof body.hero === "boolean" && { hero: body.hero }),
      ...(typeof body.featured === "boolean" && { featured: body.featured }),
      ...(typeof body.active === "boolean" && { active: body.active }),
    },
  });
  return NextResponse.json(photo);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const photo = await prisma.folioPhoto.delete({ where: { id } });

  // 관리자에서 올린 사진(Supabase Storage)은 파일도 함께 지운다. 실패해도 목록 삭제는 유지.
  const match = photo.imageUrl.match(/\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
  if (match) {
    try {
      await getSupabaseAdmin().storage.from(match[1]).remove([decodeURIComponent(match[2])]);
    } catch {
      // 저장소 설정이 없거나 이미 지워진 경우
    }
  }
  return NextResponse.json({ ok: true });
}
