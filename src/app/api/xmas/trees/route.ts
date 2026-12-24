import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { createXmasSession } from "@/lib/auth/xmas-session";
import {
  GREETING_MAX,
  NAME_MAX,
  NAME_MIN,
  cleanLine,
  isLights,
  isOrnament,
  isPin,
  isTopper,
  isTreeStyle,
} from "@/lib/xmas/constants";
import { getPhase } from "@/lib/xmas/server";

// 트리 만들기 — 이름 + PIN 4자리. 만들면 바로 주인 세션이 생긴다.
export async function POST(request: Request) {
  if (getPhase() === "closed") {
    return NextResponse.json({ error: "올해 트리는 문을 닫았어요." }, { status: 410 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const name = cleanLine(body.name);
  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    return NextResponse.json({ error: `이름은 ${NAME_MIN}~${NAME_MAX}자로 적어주세요.` }, { status: 400 });
  }
  if (!isPin(body.pin)) {
    return NextResponse.json({ error: "비밀번호는 숫자 4자리로 정해주세요." }, { status: 400 });
  }
  const greeting = cleanLine(body.greeting);
  if (greeting.length > GREETING_MAX) {
    return NextResponse.json({ error: `한마디는 ${GREETING_MAX}자 이내로 적어주세요.` }, { status: 400 });
  }
  if (!isTreeStyle(body.style) || !isTopper(body.topper) || !isLights(body.lights) || !isOrnament(body.ornament)) {
    return NextResponse.json({ error: "꾸미기 옵션이 올바르지 않아요." }, { status: 400 });
  }

  const existing = await prisma.xmasTree.findUnique({ where: { name }, select: { id: true } });
  if (existing) {
    return NextResponse.json(
      { error: `'${name}' 트리가 이미 있어요. 내 트리라면 '내 트리 열기'로 들어가 주세요.` },
      { status: 409 },
    );
  }

  const pinHash = await hashPassword(body.pin);
  try {
    const tree = await prisma.xmasTree.create({
      data: {
        name,
        pinHash,
        greeting,
        style: body.style,
        topper: body.topper,
        lights: body.lights,
        ornament: body.ornament,
      },
    });
    await createXmasSession({ sub: tree.id, name: tree.name });
    return NextResponse.json({ id: tree.id, name: tree.name });
  } catch {
    // 같은 이름이 동시에 들어온 경우(unique 충돌)
    return NextResponse.json({ error: "방금 같은 이름의 트리가 생겼어요. 다른 이름을 써주세요." }, { status: 409 });
  }
}
