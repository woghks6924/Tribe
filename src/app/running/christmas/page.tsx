import { getCurrentXmasOwner } from "@/lib/auth/xmas-session";
import { prisma } from "@/lib/prisma";
import { getPhase, getRevealAt } from "@/lib/xmas/server";
import { XmasLanding } from "@/components/xmas/landing";

export const dynamic = "force-dynamic";

export default async function XmasPage() {
  const now = new Date();
  const phase = getPhase(now);
  const session = await getCurrentXmasOwner();
  // 트리 목록은 보여주지 않는다(트리는 주인이 공유한 링크로만 찾아간다) — 숫자만 센다.
  // 닫힌 뒤에는 아무것도 읽지 않는다.
  const [trees, cards, myTree] =
    phase === "closed"
      ? [0, 0, null]
      : await Promise.all([
          prisma.xmasTree.count(),
          prisma.xmasCard.count(),
          session ? prisma.xmasTree.findUnique({ where: { id: session.sub }, select: { id: true, name: true } }) : null,
        ]);

  return (
    <XmasLanding
      stats={{ trees, cards }}
      phase={phase}
      revealAt={getRevealAt().getTime()}
      serverNow={now.getTime()}
      myTree={myTree}
    />
  );
}
