"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Lights, Topper, TreeStyle } from "@/lib/xmas/constants";
import { useRecentTrees } from "@/components/xmas/recent";
import { TreeArt } from "@/components/xmas/tree-art";

type Found = { id: string; name: string; style: TreeStyle; topper: Topper; lights: Lights; cardCount: number };

// 첫 화면의 '트리 찾기' — 이름 검색 + 이 브라우저로 최근 들른 트리.
export function FindTree({ myTreeId }: { myTreeId: string | null }) {
  const recent = useRecentTrees().filter((t) => t.id !== myTreeId);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Found[] | null>(null);
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | null>(null);
  const seq = useRef(0);

  function onChange(value: string) {
    setQuery(value);
    if (timer.current) window.clearTimeout(timer.current);
    const q = value.trim();
    if (Array.from(q).length < 2) {
      seq.current++;
      setResults(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const mine = ++seq.current;
    timer.current = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/xmas/search?q=${encodeURIComponent(q)}`);
        const data = (await res.json()) as { trees?: Found[] };
        if (mine === seq.current) setResults(data.trees ?? []);
      } catch {
        if (mine === seq.current) setResults([]);
      } finally {
        if (mine === seq.current) setLoading(false);
      }
    }, 250);
  }

  return (
    <section id="find" className="relative z-10 border-t border-(--x-line) px-5 py-16 sm:px-10 sm:py-24">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="xmas-reveal flex flex-col gap-2">
          <h2 className="xmas-display text-6xl sm:text-8xl">
            Find a <span className="xmas-serif text-(--x-red)">tree</span>
          </h2>
          <p className="text-sm text-(--x-muted)">카드를 달아줄 사람의 트리를 이름으로 찾아보세요.</p>
        </div>

        <div className="xmas-reveal relative">
          <input
            className="xmas-input py-4 pr-12 text-lg"
            value={query}
            onChange={(e) => onChange(e.target.value)}
            placeholder="이름 두 글자 이상"
            maxLength={20}
            autoComplete="off"
            enterKeyHint="search"
            aria-label="트리 이름 검색"
          />
          {loading && <span className="xmas-dot absolute top-1/2 right-4 -mt-1 h-2 w-2 rounded-full bg-(--x-red)" aria-hidden />}
        </div>

        {results !== null &&
          (results.length === 0 ? (
            <p className="border border-dashed border-(--x-line) px-4 py-6 text-center text-sm text-(--x-muted)">
              ‘{query.trim()}’ 트리를 찾지 못했어요. 이름을 다시 확인해보세요.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {results.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/running/christmas/${t.id}`}
                    className="group flex items-center gap-4 border border-(--x-line) bg-(--x-bg-2)/70 px-4 py-2.5 transition-colors hover:border-(--x-ink)"
                  >
                    <TreeArt look={t} className="xmas-still h-14 w-auto shrink-0" title={`${t.name}의 트리`} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-lg font-extrabold">{t.name}</span>
                      <span className="xmas-label text-(--x-muted)">{t.cardCount} cards</span>
                    </span>
                    <span className="text-xl transition-transform group-hover:translate-x-1" aria-hidden>
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}

        {recent.length > 0 && (
          <div className="flex flex-col gap-2">
            <span className="xmas-label text-(--x-faint)">최근 들른 트리</span>
            <ul className="flex flex-wrap gap-2">
              {recent.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/running/christmas/${t.id}`}
                    className="inline-block border border-(--x-line) px-3 py-1.5 text-sm font-bold whitespace-nowrap hover:border-(--x-ink)"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
