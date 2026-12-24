"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FolioPhotoData } from "@/lib/folio-shared";

export function FolioGallery({ photos, categoryLabel }: { photos: FolioPhotoData[]; categoryLabel: string }) {
  const albums = useMemo(() => {
    const seen: string[] = [];
    for (const p of photos) if (p.album && !seen.includes(p.album)) seen.push(p.album);
    return seen;
  }, [photos]);

  const [album, setAlbum] = useState<string>("");
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const list = useMemo(() => (album ? photos.filter((p) => p.album === album) : photos), [album, photos]);
  const current = index !== null ? list[index] : null;

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (d: number) => setIndex((i) => (i === null ? null : (i + d + list.length) % list.length)),
    [list.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, step]);

  if (photos.length === 0) {
    return <p className="px-[6vw] py-24 md:px-[4vw]">아직 올린 사진이 없습니다.</p>;
  }

  return (
    <div className="px-[6vw] pb-24 md:px-[4vw]">
      {albums.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2 md:mb-8" role="group" aria-label={`${categoryLabel} 사진 분류`}>
          {["", ...albums].map((a) => (
            <button
              key={a || "all"}
              type="button"
              aria-pressed={album === a}
              onClick={() => setAlbum(a)}
              className={`folio-btn !px-4 !py-2.5 !text-sm ${album === a ? "folio-btn-solid" : ""}`}
            >
              {a || "전체"}
            </button>
          ))}
        </div>
      )}

      <div className="fg-grid">
        {list.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            className="fg-item"
            onClick={() => setIndex(i)}
            aria-label={`${photo.title || categoryLabel} 사진 크게 보기`}
          >
            <Image
              src={photo.imageUrl}
              alt={photo.title || `${categoryLabel} 사진`}
              width={photo.width}
              height={photo.height}
              sizes="(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 46vw"
              priority={i < 4}
            />
          </button>
        ))}
      </div>

      {current && index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="사진 크게 보기"
          className="fixed inset-0 z-[100] flex flex-col bg-black text-white"
          onClick={close}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 50) step(dx > 0 ? -1 : 1);
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 text-sm">
            <span>
              {index + 1} / {list.length}
              {current.title ? <span className="ml-3 opacity-70">{current.title}</span> : null}
            </span>
            <button type="button" onClick={close} className="cursor-pointer px-2 py-1 hover:opacity-60" autoFocus>
              닫기
            </button>
          </div>
          <div className="relative min-h-0 flex-1" onClick={(e) => e.stopPropagation()}>
            <Image
              key={current.id}
              src={current.imageUrl}
              alt={current.title || `${categoryLabel} 사진`}
              fill
              sizes="100vw"
              className="object-contain"
            />
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize"
              aria-label="이전 사진"
            />
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute inset-y-0 right-0 w-1/4 cursor-e-resize"
              aria-label="다음 사진"
            />
          </div>
          <div className="flex justify-between px-5 py-4 text-sm" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => step(-1)} className="cursor-pointer px-2 py-1 hover:opacity-60">
              이전
            </button>
            <button type="button" onClick={() => step(1)} className="cursor-pointer px-2 py-1 hover:opacity-60">
              다음
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
