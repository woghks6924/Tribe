"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/hwanb/sports", label: "스포츠" },
  { href: "/hwanb/wedding", label: "웨딩" },
  { href: "/hwanb/events", label: "행사" },
  { href: "/hwanb/pricing", label: "가격" },
  { href: "/hwanb/contact", label: "문의" },
];

export function FolioNav({ artistName, solid = false }: { artistName: string; solid?: boolean }) {
  const pathname = usePathname();
  return (
    <header
      className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-[6vw] py-4 transition-colors duration-700 md:px-[4vw] md:py-5"
      style={solid ? { background: "var(--bg)" } : undefined}
    >
      <Link href="/hwanb" className="text-[15px] font-extrabold tracking-[-0.02em] md:text-lg">
        {artistName}
      </Link>
      <nav aria-label="주요 메뉴" className="flex items-center gap-3.5 text-[13px] font-semibold md:gap-7 md:text-[15px]">
        {LINKS.map((l) => {
          const active = pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={active ? "folio-link" : "hover:opacity-60"}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
