import type { Metadata } from "next";
import { FolioShell } from "@/components/folio/folio-shell";
import { FolioPricing } from "@/components/folio/folio-pricing";
import { folioCategoryBySlug, getFolioPricing, getFolioSettings } from "@/lib/folio";

export const metadata: Metadata = {
  title: "가격",
  description: "스포츠, 웨딩, 행사 촬영 가격 안내",
};

export default async function FolioPricingPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const [{ c }, settings, sections] = await Promise.all([searchParams, getFolioSettings(), getFolioPricing()]);
  const initial = folioCategoryBySlug(c ?? "")?.key ?? null;

  return (
    <FolioShell tone="light" settings={settings}>
      <div className="px-[6vw] pt-[22svh] pb-24 md:px-[4vw]">
        <h1 className="text-[21vw] leading-[0.9] font-extrabold tracking-[-0.045em] md:text-[11vw]">가격</h1>
        <FolioPricing sections={sections} initialCategory={initial} kakaoUrl={settings.kakaoUrl} />
      </div>
    </FolioShell>
  );
}
