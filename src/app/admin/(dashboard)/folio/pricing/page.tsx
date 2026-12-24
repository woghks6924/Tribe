import { prisma } from "@/lib/prisma";
import { FolioPricingManager } from "@/components/admin/folio-pricing-manager";

export const dynamic = "force-dynamic";

export default async function AdminFolioPricingPage() {
  const sections = await prisma.folioPriceSection.findMany({
    orderBy: { sortOrder: "asc" },
    include: { rows: { orderBy: { sortOrder: "asc" } } },
  });
  return (
    <div className="flex flex-col gap-8 px-5 py-10 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-sans text-2xl font-extrabold tracking-[0.02em]">작가 포트폴리오 · 가격표</h1>
        <p className="text-sm text-ink-muted">
          가격표는 구역 단위로 관리합니다. 구역마다 내용을 고친 뒤 그 구역의 저장을 눌러야 /hwanb/pricing 에 반영됩니다.
        </p>
      </div>
      <FolioPricingManager
        sections={sections.map((s) => ({
          id: s.id,
          category: s.category,
          tab: s.tab,
          heading: s.heading,
          note: s.note,
          layout: s.layout,
          active: s.active,
          rows: s.rows.map((r) => ({ name: r.name, price: r.price, originalPrice: r.originalPrice, details: r.details })),
        }))}
      />
    </div>
  );
}
