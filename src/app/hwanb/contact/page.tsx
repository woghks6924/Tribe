import type { Metadata } from "next";
import { FolioShell } from "@/components/folio/folio-shell";
import { FolioContactForm } from "@/components/folio/folio-contact-form";
import { folioCategoryBySlug, folioInstagramDmUrl, getFolioSettings } from "@/lib/folio";

export const metadata: Metadata = {
  title: "촬영 문의",
  description: "인스타그램 DM 또는 메일로 촬영을 문의하세요.",
};

export default async function FolioContactPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const [{ c }, settings] = await Promise.all([searchParams, getFolioSettings()]);
  const initial = folioCategoryBySlug(c ?? "")?.key ?? "";

  return (
    <FolioShell tone="black" settings={settings}>
      <div className="px-[6vw] pt-[22svh] pb-24 md:px-[4vw]">
        <h1 className="text-[17vw] leading-[0.9] font-extrabold tracking-[-0.045em] md:text-[11vw]">촬영 문의</h1>

        <div className="mt-12 grid gap-16 md:mt-16 md:grid-cols-[1.3fr_1fr] md:gap-[8vw]">
          <FolioContactForm
            initialCategory={initial}
            instagramHandle={settings.instagramHandle}
            email={settings.email}
            artistName={settings.artistName}
          />

          <div className="flex flex-col gap-10">
            <div>
              <h2 className="text-sm opacity-60">바로 연락하기</h2>
              <ul className="mt-4 flex flex-col gap-3 text-xl font-semibold">
                <li>
                  <a
                    href={folioInstagramDmUrl(settings.instagramHandle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="folio-link"
                  >
                    인스타그램 DM @{settings.instagramHandle}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`} className="folio-link break-all">
                    {settings.email}
                  </a>
                </li>
              </ul>
            </div>
            {settings.kakaoUrl && (
              <div>
                <h2 className="text-sm opacity-60">웨딩 촬영(르플루스냅)</h2>
                <p className="mt-4 text-[16px] leading-[1.7]">
                  서브스냅과 야외스냅은 카카오톡 채널에서도 문의를 받습니다.
                </p>
                <a href={settings.kakaoUrl} target="_blank" rel="noopener noreferrer" className="folio-btn mt-4">
                  카카오톡으로 문의하기
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </FolioShell>
  );
}
