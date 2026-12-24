import { getCurrentXmasOwner } from "@/lib/auth/xmas-session";
import { getPhase, getRevealAt, getTreeSummaries } from "@/lib/xmas/server";
import { XmasLanding } from "@/components/xmas/landing";

export const dynamic = "force-dynamic";

export default async function XmasPage() {
  const now = new Date();
  const phase = getPhase(now);
  // 닫힌 뒤에는 데이터를 읽지 않는다(크론이 지우기 전이라도 노출하지 않음).
  const [trees, session] = await Promise.all([
    phase === "closed" ? Promise.resolve([]) : getTreeSummaries(),
    getCurrentXmasOwner(),
  ]);
  const myTree = session ? (trees.find((t) => t.id === session.sub) ?? null) : null;

  return (
    <XmasLanding
      trees={trees}
      phase={phase}
      revealAt={getRevealAt().getTime()}
      serverNow={now.getTime()}
      myTree={myTree ? { id: myTree.id, name: myTree.name } : null}
    />
  );
}
