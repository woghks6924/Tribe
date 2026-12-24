"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  FOLIO_CATEGORIES,
  parseFolioDetails,
  type FolioCategoryKey,
  type FolioPriceSectionData,
} from "@/lib/folio-shared";

export function FolioPricing({
  sections,
  initialCategory,
  kakaoUrl,
}: {
  sections: FolioPriceSectionData[];
  initialCategory: FolioCategoryKey | null;
  kakaoUrl: string;
}) {
  const available = FOLIO_CATEGORIES.filter((c) => sections.some((s) => s.category === c.key));
  const [category, setCategory] = useState<FolioCategoryKey>(
    initialCategory && available.some((c) => c.key === initialCategory)
      ? initialCategory
      : (available[0]?.key ?? "SPORTS"),
  );
  const inCategory = useMemo(() => sections.filter((s) => s.category === category), [sections, category]);
  const tabs = useMemo(() => {
    const seen: string[] = [];
    for (const s of inCategory) if (s.tab && !seen.includes(s.tab)) seen.push(s.tab);
    return seen;
  }, [inCategory]);
  const [tabByCategory, setTabByCategory] = useState<Partial<Record<FolioCategoryKey, string>>>({});
  const tab = tabByCategory[category] ?? tabs[0] ?? "";
  const visible = inCategory.filter((s) => !s.tab || s.tab === tab);
  const cat = FOLIO_CATEGORIES.find((c) => c.key === category)!;

  if (available.length === 0) {
    return <p className="mt-12">가격 안내를 준비하고 있습니다. 문의 주시면 바로 안내드립니다.</p>;
  }

  return (
    <div className="mt-10 md:mt-14">
      <div className="flex flex-wrap gap-2" role="group" aria-label="촬영 분야">
        {available.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={category === c.key}
            onClick={() => setCategory(c.key)}
            className={`folio-btn !px-6 ${category === c.key ? "folio-btn-solid" : ""}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {tabs.length > 1 && (
        <div className="mt-8 flex gap-6 border-b border-current/20 text-lg font-semibold" role="group" aria-label={`${cat.label} 상품`}>
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => setTabByCategory((prev) => ({ ...prev, [category]: t }))}
              className={`-mb-px cursor-pointer border-b-2 pb-3 ${tab === t ? "border-current" : "border-transparent opacity-50 hover:opacity-100"}`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-col gap-14 md:gap-16">
        {visible.map((s) => (
          <section key={s.id} aria-labelledby={`price-${s.id}`}>
            <h2 id={`price-${s.id}`} className="text-2xl font-extrabold tracking-[-0.02em] md:text-3xl">
              {s.heading}
            </h2>
            {s.note && <p className="mt-2 max-w-3xl text-[15px] leading-[1.7] opacity-70">{s.note}</p>}
            <div className="mt-6">
              {s.layout === "CARDS" && <Cards section={s} />}
              {s.layout === "TABLE" && <Table section={s} />}
              {s.layout === "LIST" && <List section={s} />}
              {s.layout === "NOTES" && <Notes section={s} />}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-16 flex flex-wrap gap-3 border-t border-current/20 pt-8">
        <Link href={`/hwanb/contact?c=${cat.slug}`} className="folio-btn folio-btn-solid">
          {cat.label} 촬영 문의하기
        </Link>
        {category === "WEDDING" && kakaoUrl && (
          <a href={kakaoUrl} target="_blank" rel="noopener noreferrer" className="folio-btn">
            카카오톡으로 문의하기
          </a>
        )}
      </div>
    </div>
  );
}

function Cards({ section }: { section: FolioPriceSectionData }) {
  return (
    <div className="grid gap-px border border-current/25 bg-current/25 md:grid-cols-3">
      {section.rows.map((r) => (
        <div key={r.id} className="flex flex-col gap-5 bg-[var(--bg)] p-6 md:p-8">
          <h3 className="text-lg font-semibold">{r.name}</h3>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-3xl font-extrabold tracking-[-0.02em]">{r.price}</span>
            {r.originalPrice && (
              <span className="text-[16px] opacity-50">
                <span className="sr-only">할인 전 </span>
                <s>{r.originalPrice}</s>
              </span>
            )}
          </p>
          <dl className="flex flex-col gap-3 border-t border-current/20 pt-5 text-[15px] leading-[1.6]">
            {parseFolioDetails(r.details).map((d, i) => (
              <div key={i}>
                {d.label && <dt className="text-sm opacity-60">{d.label}</dt>}
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

function Table({ section }: { section: FolioPriceSectionData }) {
  const parsed = section.rows.map((r) => ({ row: r, details: parseFolioDetails(r.details) }));
  const columns: string[] = [];
  for (const p of parsed) for (const d of p.details) if (d.label && !columns.includes(d.label)) columns.push(d.label);
  const hasPrice = section.rows.some((r) => r.price);

  return (
    <>
      {/* 넓은 화면: 표 */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b border-current text-sm">
              <th scope="col" className="py-3 pr-4 font-semibold">
                구분
              </th>
              {hasPrice && (
                <th scope="col" className="px-4 py-3 font-semibold">
                  단가
                </th>
              )}
              {columns.map((c) => (
                <th key={c} scope="col" className="px-4 py-3 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parsed.map(({ row, details }) => (
              <tr key={row.id} className="border-b border-current/20 align-top">
                <th scope="row" className="py-4 pr-4 font-semibold">
                  {row.name}
                </th>
                {hasPrice && <td className="px-4 py-4 font-semibold whitespace-nowrap">{row.price}</td>}
                {columns.map((c) => (
                  <td key={c} className="px-4 py-4 tabular-nums">
                    {details.find((d) => d.label === c)?.value ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* 좁은 화면: 행마다 묶음 */}
      <div className="flex flex-col lg:hidden">
        {parsed.map(({ row, details }) => (
          <div key={row.id} className="border-t border-current/25 py-5 last:border-b">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-semibold">{row.name}</h3>
              <span className="font-extrabold whitespace-nowrap">{row.price}</span>
            </div>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[15px]">
              {details.map((d, i) => (
                <div key={i} className="contents">
                  <dt className="opacity-60">{d.label}</dt>
                  <dd className="tabular-nums">{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}

function List({ section }: { section: FolioPriceSectionData }) {
  return (
    <ul className="max-w-4xl">
      {section.rows.map((r) => (
        <li
          key={r.id}
          className="flex flex-col gap-1 border-t border-current/25 py-4 last:border-b sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
        >
          <div>
            <span className="font-semibold">{r.name}</span>
            {r.details && <p className="mt-1 text-sm leading-[1.6] whitespace-pre-line opacity-65">{r.details}</p>}
          </div>
          <span className="font-extrabold sm:text-right sm:whitespace-nowrap">{r.price}</span>
        </li>
      ))}
    </ul>
  );
}

function Notes({ section }: { section: FolioPriceSectionData }) {
  return (
    <ul className="flex max-w-3xl list-disc flex-col gap-2 pl-5 text-[15px] leading-[1.7]">
      {section.rows.map((r) => (
        <li key={r.id}>
          {r.name}
          {r.price && <span className="ml-2 font-semibold">{r.price}</span>}
        </li>
      ))}
    </ul>
  );
}
