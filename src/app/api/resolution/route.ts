import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import {
  MAX_NOTES,
  NAME_MAX,
  TEXT_MAX,
  clampPlace,
  clampRotation,
  cleanLine,
  isCategory,
  isColor,
  isFont,
  isKind,
  isPin,
} from "@/lib/resolution/constants";
import { getNotes } from "@/lib/resolution/server";

// 1분 동안 벽 전체에 붙일 수 있는 개수 — 도배 방지용 최소 장치.
const BURST_LIMIT = 20;

export async function GET() {
  return NextResponse.json({ notes: await getNotes() }, { headers: { "Cache-Control": "no-store" } });
}

// 다짐 붙이기 — 로그인 없이 누구나. 비밀번호 4자리는 나중에 고치거나 지울 때 쓴다.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const name = cleanLine(body.name);
  if (!name || name.length > NAME_MAX) {
    return NextResponse.json({ error: `이름을 ${NAME_MAX}자 이내로 적어주세요.` }, { status: 400 });
  }
  const text = cleanLine(body.text);
  if (!text) return NextResponse.json({ error: "다짐을 적어주세요." }, { status: 400 });
  if (text.length > TEXT_MAX) {
    return NextResponse.json({ error: `다짐은 ${TEXT_MAX}자 이내로 적어주세요.` }, { status: 400 });
  }
  if (!isCategory(body.category) || !isKind(body.kind) || !isColor(body.color) || !isFont(body.font)) {
    return NextResponse.json({ error: "종류와 모양을 골라주세요." }, { status: 400 });
  }
  if (!isPin(body.pin)) {
    return NextResponse.json({ error: "비밀번호는 숫자 4자리로 적어주세요." }, { status: 400 });
  }
  const place = clampPlace(body.x, body.y);
  if (!place) return NextResponse.json({ error: "붙일 자리를 골라주세요." }, { status: 400 });

  const [total, recent] = await Promise.all([
    prisma.resolutionNote.count(),
    prisma.resolutionNote.count({ where: { createdAt: { gte: new Date(Date.now() - 60 * 1000) } } }),
  ]);
  if (total >= MAX_NOTES) return NextResponse.json({ error: "벽이 가득 찼어요." }, { status: 409 });
  if (recent >= BURST_LIMIT) {
    return NextResponse.json({ error: "지금 벽이 붐벼요. 잠시 후 다시 붙여주세요." }, { status: 429 });
  }

  const note = await prisma.resolutionNote.create({
    data: {
      name,
      text,
      category: body.category,
      kind: body.kind,
      color: body.color,
      font: body.font,
      x: place.x,
      y: place.y,
      rotation: clampRotation(body.rotation),
      pinHash: await hashPassword(body.pin),
    },
    select: { id: true },
  });
  return NextResponse.json({ id: note.id });
}
