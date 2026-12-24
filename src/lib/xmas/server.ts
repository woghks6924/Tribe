import { prisma } from "@/lib/prisma";
import {
  XMAS_CLOSE_AT,
  XMAS_REVEAL_AT_DEFAULT,
  type Lights,
  type OrnamentKind,
  type Topper,
  type TreeStyle,
  type XmasPhase,
} from "@/lib/xmas/constants";

export function getRevealAt(): Date {
  const override = process.env.XMAS_REVEAL_AT;
  const d = override ? new Date(override) : null;
  return d && !Number.isNaN(d.getTime()) ? d : new Date(XMAS_REVEAL_AT_DEFAULT);
}

export function getCloseAt(): Date {
  return new Date(XMAS_CLOSE_AT);
}

export function getPhase(now: Date = new Date()): XmasPhase {
  if (now >= getCloseAt()) return "closed";
  return now >= getRevealAt() ? "open" : "before";
}

export type TreeSummary = {
  id: string;
  name: string;
  greeting: string;
  style: TreeStyle;
  topper: Topper;
  lights: Lights;
  ornament: OrnamentKind;
  cardCount: number;
  // 달린 카드들의 오너먼트(달린 순서). 본문·이름은 담지 않는다.
  cardOrnaments: OrnamentKind[];
};

export type CardView = {
  id: string;
  authorName: string;
  ornament: OrnamentKind;
  // 공개 시각 전에는 null. 열린 뒤에는 누구나 읽을 수 있다(전체 공개).
  body: string | null;
  // 이 브라우저로 단 카드(비밀번호 없이 지울 수 있다)
  mine: boolean;
  // 쓴 사람이 카드 비밀번호를 걸어 둔 카드
  hasPin: boolean;
};

export type TreeDetail = TreeSummary & { cards: CardView[] };

type TreeRow = {
  id: string;
  name: string;
  greeting: string;
  style: string;
  topper: string;
  lights: string;
  ornament: string;
};

function toSummary(row: TreeRow, cardOrnaments: string[]): TreeSummary {
  return {
    id: row.id,
    name: row.name,
    greeting: row.greeting,
    style: row.style as TreeStyle,
    topper: row.topper as Topper,
    lights: row.lights as Lights,
    ornament: row.ornament as OrnamentKind,
    cardCount: cardOrnaments.length,
    cardOrnaments: cardOrnaments as OrnamentKind[],
  };
}

export async function getTreeSummaries(): Promise<TreeSummary[]> {
  const rows = await prisma.xmasTree.findMany({
    orderBy: { createdAt: "asc" },
    include: { cards: { select: { ornament: true }, orderBy: { createdAt: "asc" } } },
  });
  return rows.map((r) => toSummary(r, r.cards.map((c) => c.ornament)));
}

export async function getTreeDetail(id: string, myCardIds: Set<string>): Promise<TreeDetail | null> {
  const row = await prisma.xmasTree.findUnique({
    where: { id },
    include: { cards: { orderBy: { createdAt: "asc" } } },
  });
  if (!row) return null;

  const revealed = getPhase() === "open";

  return {
    ...toSummary(row, row.cards.map((c) => c.ornament)),
    cards: row.cards.map((c) => ({
      id: c.id,
      authorName: c.authorName,
      ornament: c.ornament as OrnamentKind,
      body: revealed ? c.body : null,
      mine: myCardIds.has(c.id),
      hasPin: c.pinHash !== null,
    })),
  };
}
