import { FolioNav } from "@/components/folio/folio-nav";
import { FolioFooter } from "@/components/folio/folio-footer";
import type { FolioSettingsData } from "@/lib/folio-shared";

export type FolioTone = "black" | "sports" | "wedding" | "events" | "light";

// 메인을 뺀 모든 페이지의 틀: 톤(배경·글자색) + 상단 메뉴 + 하단 연락처.
export function FolioShell({
  tone,
  settings,
  children,
}: {
  tone: FolioTone;
  settings: FolioSettingsData;
  children: React.ReactNode;
}) {
  return (
    <div className="folio-tone flex flex-col" data-tone={tone}>
      <FolioNav artistName={settings.artistName} solid />
      <main className="flex-1">{children}</main>
      <FolioFooter settings={settings} />
    </div>
  );
}
