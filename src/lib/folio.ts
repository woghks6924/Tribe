import { cache } from "react";
import { prisma } from "@/lib/prisma";
import {
  FOLIO_CATEGORIES,
  type FolioCategoryKey,
  type FolioPhotoData,
  type FolioPriceSectionData,
  type FolioSettingsData,
} from "@/lib/folio-shared";

export * from "@/lib/folio-shared";

// 한 요청 안에서 메타데이터·페이지가 같이 불러도 DB는 한 번만 조회한다.
export const getFolioSettings = cache(async (): Promise<FolioSettingsData> => {
  const s = await prisma.folioSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });
  return {
    artistName: s.artistName,
    tagline: s.tagline,
    intro: s.intro,
    heroVideoUrl: s.heroVideoUrl,
    instagramHandle: s.instagramHandle.replace(/^@/, ""),
    email: s.email,
    kakaoUrl: s.kakaoUrl,
    weddingInstagramHandle: s.weddingInstagramHandle.replace(/^@/, ""),
    clients: s.clients,
    sportsBlurb: s.sportsBlurb,
    weddingBlurb: s.weddingBlurb,
    eventsBlurb: s.eventsBlurb,
  };
});

const photoSelect = {
  id: true,
  category: true,
  album: true,
  title: true,
  imageUrl: true,
  width: true,
  height: true,
} as const;

export async function getFolioPhotos(category: FolioCategoryKey): Promise<FolioPhotoData[]> {
  return prisma.folioPhoto.findMany({
    where: { category, active: true },
    orderBy: { sortOrder: "asc" },
    select: photoSelect,
  });
}

export async function getFolioHomePhotos(): Promise<{
  hero: FolioPhotoData[];
  featured: Record<FolioCategoryKey, FolioPhotoData[]>;
}> {
  const photos = await prisma.folioPhoto.findMany({
    where: { active: true, OR: [{ hero: true }, { featured: true }] },
    orderBy: [{ sortOrder: "asc" }],
    select: { ...photoSelect, hero: true, featured: true },
  });
  const featured: Record<FolioCategoryKey, FolioPhotoData[]> = { SPORTS: [], WEDDING: [], EVENTS: [] };
  const heroByCategory: Record<FolioCategoryKey, FolioPhotoData[]> = { SPORTS: [], WEDDING: [], EVENTS: [] };
  for (const p of photos) {
    if (p.featured) featured[p.category].push(p);
    if (p.hero) heroByCategory[p.category].push(p);
  }
  // 첫 화면 슬라이드는 한 분야가 연달아 나오지 않도록 분야를 번갈아 섞는다.
  const hero: FolioPhotoData[] = [];
  for (let i = 0; hero.length < photos.filter((p) => p.hero).length; i++) {
    for (const c of FOLIO_CATEGORIES) {
      const p = heroByCategory[c.key][i];
      if (p) hero.push(p);
    }
  }
  return { hero, featured };
}

export async function getFolioPricing(): Promise<FolioPriceSectionData[]> {
  const sections = await prisma.folioPriceSection.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { rows: { orderBy: { sortOrder: "asc" } } },
  });
  return sections.map((s) => ({
    id: s.id,
    category: s.category,
    tab: s.tab,
    heading: s.heading,
    note: s.note,
    layout: s.layout,
    rows: s.rows.map((r) => ({
      id: r.id,
      name: r.name,
      price: r.price,
      originalPrice: r.originalPrice,
      details: r.details,
    })),
  }));
}

