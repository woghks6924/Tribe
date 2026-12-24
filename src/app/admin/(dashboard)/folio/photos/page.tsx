import { prisma } from "@/lib/prisma";
import { FolioPhotoManager } from "@/components/admin/folio-photo-manager";

export const dynamic = "force-dynamic";

export default async function AdminFolioPhotosPage() {
  const photos = await prisma.folioPhoto.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] });
  return (
    <div className="flex flex-col gap-8 px-5 py-10 md:px-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-sans text-2xl font-extrabold tracking-[0.02em]">작가 포트폴리오 · 사진</h1>
        <p className="text-sm text-ink-muted">
          분야별로 사진을 올리고, 순서와 메인 화면 노출을 정합니다. 바꾼 내용은 /hwanb 에 바로 반영됩니다.
        </p>
      </div>
      <FolioPhotoManager
        photos={photos.map((p) => ({
          id: p.id,
          category: p.category,
          album: p.album,
          title: p.title,
          imageUrl: p.imageUrl,
          hero: p.hero,
          featured: p.featured,
          active: p.active,
        }))}
      />
    </div>
  );
}
