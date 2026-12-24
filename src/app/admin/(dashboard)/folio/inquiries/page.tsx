import { prisma } from "@/lib/prisma";
import { FolioInquiryList } from "@/components/admin/folio-inquiry-list";

export const dynamic = "force-dynamic";

export default async function AdminFolioInquiriesPage() {
  const inquiries = await prisma.folioInquiry.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="flex flex-col gap-8 px-5 py-10 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-sans text-2xl font-extrabold tracking-[0.02em]">작가 포트폴리오 · 문의</h1>
        <p className="text-sm text-ink-muted">
          방문자가 문의 양식에서 DM 또는 메일 보내기를 누르면 같은 내용이 여기에 남습니다. 실제 DM·메일이 전송됐는지는
          인스타그램과 메일함에서 확인하세요.
        </p>
      </div>
      <FolioInquiryList inquiries={inquiries.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() }))} />
    </div>
  );
}
