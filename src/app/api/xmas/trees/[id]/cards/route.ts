import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTHOR_MAX, CARD_BODY_MAX, cleanBody, cleanLine, isOrnament, isPin } from "@/lib/xmas/constants";
import { getPhase } from "@/lib/xmas/server";
import { hashPassword } from "@/lib/auth/password";
import { hasWrittenTo, markWritten } from "@/lib/xmas/written";

// 한 트리에 1분 동안 달 수 있는 카드 수 — 도배 방지용 최소 장치.
const BURST_LIMIT = 8;
// 카드 수에는 사실상 제한이 없다 — 트리에는 최근 것만 오너먼트로 걸리고 나머지는 목록으로 보인다.
// 이 숫자는 비정상적인 도배를 막는 안전선일 뿐이다.
const MAX_CARDS_PER_TREE = 1000;

// 카드 달기 — 로그인 없이 누구나, 한 트리에 한 장. 본문은 공개 시각 전까지 어떤 응답에도 실리지 않는다.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (getPhase() === "closed") {
    return NextResponse.json({ error: "올해 트리는 문을 닫았어요." }, { status: 410 });
  }

  // 한 사람이 한 트리에 한 장 — 로그인이 없어서 브라우저 단위로만 막는다.
  if (await hasWrittenTo(id)) {
    return NextResponse.json({ error: "이 트리에는 이미 카드를 달았어요. 한 트리에 한 장만 달 수 있어요." }, { status: 409 });
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const authorName = cleanLine(body.authorName);
  if (!authorName || authorName.length > AUTHOR_MAX) {
    return NextResponse.json({ error: `보내는 사람 이름을 ${AUTHOR_MAX}자 이내로 적어주세요.` }, { status: 400 });
  }
  const text = cleanBody(body.body);
  if (!text) {
    return NextResponse.json({ error: "카드 내용을 적어주세요." }, { status: 400 });
  }
  if (text.length > CARD_BODY_MAX) {
    return NextResponse.json({ error: `카드는 ${CARD_BODY_MAX}자 이내로 적어주세요.` }, { status: 400 });
  }
  if (!isOrnament(body.ornament)) {
    return NextResponse.json({ error: "오너먼트를 골라주세요." }, { status: 400 });
  }
  // 카드 비밀번호는 선택 — 넣었다면 숫자 4자리여야 한다.
  const pin = typeof body.pin === "string" ? body.pin.trim() : "";
  if (pin && !isPin(pin)) {
    return NextResponse.json({ error: "카드 비밀번호는 숫자 4자리로 적어주세요." }, { status: 400 });
  }

  const tree = await prisma.xmasTree.findUnique({ where: { id }, select: { id: true } });
  if (!tree) {
    return NextResponse.json({ error: "트리를 찾을 수 없어요." }, { status: 404 });
  }

  const [total, recent] = await Promise.all([
    prisma.xmasCard.count({ where: { treeId: id } }),
    prisma.xmasCard.count({ where: { treeId: id, createdAt: { gte: new Date(Date.now() - 60 * 1000) } } }),
  ]);
  if (total >= MAX_CARDS_PER_TREE) {
    return NextResponse.json({ error: "이 트리는 카드가 가득 찼어요." }, { status: 409 });
  }
  if (recent >= BURST_LIMIT) {
    return NextResponse.json({ error: "카드가 너무 빨리 달리고 있어요. 잠시 후 다시 시도해주세요." }, { status: 429 });
  }

  const card = await prisma.xmasCard.create({
    data: { treeId: id, authorName, body: text, ornament: body.ornament, pinHash: pin ? await hashPassword(pin) : null },
  });
  await markWritten(id, card.id);
  return NextResponse.json({ id: card.id });
}
