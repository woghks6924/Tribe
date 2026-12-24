import { prisma } from "@/lib/prisma";
import { XmasTreeManager } from "@/components/admin/xmas-tree-manager";

export const dynamic = "force-dynamic";

export default async function AdminXmasPage() {
  const trees = await prisma.xmasTree.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { cards: true } } },
  });

  return (
    <div className="flex flex-col gap-8 px-8 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-sans text-2xl font-extrabold tracking-[0.02em]">Christmas — Trees</h1>
        <p className="text-sm text-ink-muted">
          트리 {trees.length}그루. 비밀번호를 잊은 사람은 여기서 0000으로 초기화해 주세요. 2027년 1월 1일에 전부 자동 삭제됩니다.
        </p>
      </div>
      <XmasTreeManager
        trees={trees.map((t) => ({
          id: t.id,
          name: t.name,
          greeting: t.greeting,
          cardCount: t._count.cards,
          failedLoginCount: t.failedLoginCount,
          lockedUntil: t.lockedUntil ? t.lockedUntil.toISOString() : null,
          createdAt: t.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
