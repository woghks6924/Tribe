import { FOLIO_CATEGORIES, type FolioCategoryKey } from "@/lib/folio-shared";

export function parseFolioCategory(value: unknown): FolioCategoryKey | null {
  return FOLIO_CATEGORIES.find((c) => c.key === value)?.key ?? null;
}

export function str(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// "YYYY-MM-DD" → DATE 컬럼용 Date(UTC 자정). 형식이 틀리면 null.
export function parseDateOnly(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}
