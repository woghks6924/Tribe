import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FOLIO_CATEGORIES } from "@/lib/folio-shared";

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// 방문자가 "DM으로 보내기 / 메일로 보내기"를 누를 때 같은 내용을 관리자 문의 목록에도 남긴다.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });

  // 숨겨둔 칸이 채워져 있으면 자동 프로그램 — 저장하지 않고 정상 응답만 돌려준다.
  if (clean(body.website, 10)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 80);
  const contact = clean(body.contact, 120);
  const message = clean(body.message, 2000);
  const shootDate = clean(body.shootDate, 80);
  const channel = body.channel === "dm" || body.channel === "mail" ? body.channel : "";
  const category = FOLIO_CATEGORIES.find((c) => c.key === body.category)?.key ?? null;

  if (!name || !contact || !message) {
    return NextResponse.json({ error: "이름, 연락처, 문의 내용을 적어주세요." }, { status: 400 });
  }

  await prisma.folioInquiry.create({
    data: { category, name, contact, shootDate: shootDate || null, message, channel },
  });

  return NextResponse.json({ ok: true });
}
