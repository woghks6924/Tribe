// 클라이언트 컴포넌트에서도 쓰는 타입·상수·순수 함수 (DB 접근 없음).

export type FolioCategoryKey = "SPORTS" | "WEDDING" | "EVENTS";

export const FOLIO_CATEGORIES: {
  key: FolioCategoryKey;
  slug: "sports" | "wedding" | "events";
  label: string;
  en: string;
}[] = [
  { key: "SPORTS", slug: "sports", label: "스포츠", en: "Sports" },
  { key: "WEDDING", slug: "wedding", label: "웨딩", en: "Wedding" },
  { key: "EVENTS", slug: "events", label: "행사", en: "Events" },
];

export function folioCategoryBySlug(slug: string) {
  return FOLIO_CATEGORIES.find((c) => c.slug === slug) ?? null;
}

export function folioCategoryLabel(key: FolioCategoryKey | null | undefined) {
  return FOLIO_CATEGORIES.find((c) => c.key === key)?.label ?? "기타";
}

export type FolioPhotoData = {
  id: string;
  category: FolioCategoryKey;
  album: string;
  title: string;
  imageUrl: string;
  width: number;
  height: number;
};

export type FolioSettingsData = {
  artistName: string;
  tagline: string;
  intro: string;
  heroVideoUrl: string;
  instagramHandle: string;
  email: string;
  kakaoUrl: string;
  weddingInstagramHandle: string;
  clients: string;
  sportsBlurb: string;
  weddingBlurb: string;
  eventsBlurb: string;
};

export function folioBlurb(settings: FolioSettingsData, key: FolioCategoryKey) {
  if (key === "SPORTS") return settings.sportsBlurb;
  if (key === "WEDDING") return settings.weddingBlurb;
  return settings.eventsBlurb;
}

export type FolioPriceRowData = {
  id: string;
  name: string;
  price: string;
  originalPrice: string;
  details: string;
};

export type FolioPriceSectionData = {
  id: string;
  category: FolioCategoryKey;
  tab: string;
  heading: string;
  note: string;
  layout: "CARDS" | "TABLE" | "LIST" | "NOTES";
  rows: FolioPriceRowData[];
};

// "항목: 값" 줄은 항목/값으로, 그 외 줄은 값만 있는 줄로 나눈다.
export function parseFolioDetails(details: string): { label: string; value: string }[] {
  return details
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const i = line.indexOf(":");
      if (i > 0 && i < 20) return { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() };
      return { label: "", value: line };
    });
}

export function folioInstagramDmUrl(handle: string) {
  return `https://ig.me/m/${handle.replace(/^@/, "")}`;
}
