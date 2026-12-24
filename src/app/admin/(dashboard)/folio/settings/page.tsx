import { FolioSettingsForm } from "@/components/admin/folio-settings-form";
import { getFolioSettings } from "@/lib/folio";

export const dynamic = "force-dynamic";

export default async function AdminFolioSettingsPage() {
  const settings = await getFolioSettings();
  return (
    <div className="flex flex-col gap-8 px-5 py-10 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-sans text-2xl font-extrabold tracking-[0.02em]">작가 포트폴리오 · 설정</h1>
        <p className="text-sm text-ink-muted">메인 화면 문구, 연락처, 분야 소개를 바꿉니다.</p>
      </div>
      <FolioSettingsForm settings={settings} />
    </div>
  );
}
