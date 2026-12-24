import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentXmasOwner } from "@/lib/auth/xmas-session";
import { prisma } from "@/lib/prisma";
import { getPhase, getRevealAt, getTreeDetail } from "@/lib/xmas/server";
import { getMyCardIds, hasWrittenTo } from "@/lib/xmas/written";
import { XmasTreeView } from "@/components/xmas/tree-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/running/christmas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const tree = await prisma.xmasTree.findUnique({ where: { id }, select: { name: true } });
  if (!tree) return {};
  return {
    title: `${tree.name}의 트리 — TRI.BE-MAS`,
    description: `${tree.name}의 크리스마스 트리에 카드를 달아주세요. 카드는 12월 25일에 열립니다.`,
  };
}

export default async function XmasTreePage({ params, searchParams }: PageProps<"/running/christmas/[id]">) {
  const { id } = await params;
  const now = new Date();
  const phase = getPhase(now);
  if (phase === "closed") redirect("/running/christmas");

  const session = await getCurrentXmasOwner();
  const [tree, alreadyWrote] = await Promise.all([getTreeDetail(id, await getMyCardIds()), hasWrittenTo(id)]);
  if (!tree) notFound();

  const query = await searchParams;

  return (
    <XmasTreeView
      tree={tree}
      phase={phase}
      revealAt={getRevealAt().getTime()}
      serverNow={now.getTime()}
      isOwner={session?.sub === tree.id}
      alreadyWrote={alreadyWrote}
      justCreated={query.new === "1" && session?.sub === tree.id}
    />
  );
}
