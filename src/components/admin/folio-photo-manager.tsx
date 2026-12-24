"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { uploadLargeFile } from "@/lib/supabase-browser";
import { FOLIO_CATEGORIES, type FolioCategoryKey } from "@/lib/folio-shared";

const BUCKET = "studio-portfolio";

type Photo = {
  id: string;
  category: FolioCategoryKey;
  album: string;
  title: string;
  imageUrl: string;
  hero: boolean;
  featured: boolean;
  active: boolean;
};

const field =
  "w-full border border-line-strong bg-transparent px-2.5 py-1.5 text-xs outline-none placeholder:text-ink-faint focus:border-ink";

export function FolioPhotoManager({ photos }: { photos: Photo[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState<FolioCategoryKey>("SPORTS");
  const [album, setAlbum] = useState("");
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const list = useMemo(() => photos.filter((p) => p.category === category), [photos, category]);
  const albums = useMemo(() => Array.from(new Set(list.map((p) => p.album).filter(Boolean))), [list]);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    let done = 0;
    try {
      for (const original of files) {
        setProgress(`${done + 1} / ${files.length} 올리는 중`);
        // 카메라 원본은 수십 MB라 긴 변 2400px로 줄여서 올린다(화면용으로 충분, 저장 용량 절약).
        const file = await imageCompression(original, {
          maxWidthOrHeight: 2400,
          initialQuality: 0.85,
          useWebWorker: true,
          fileType: "image/jpeg",
        });
        const bitmap = await createImageBitmap(file);
        const { width, height } = bitmap;
        bitmap.close();
        const named = new File([file], original.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
        const imageUrl = await uploadLargeFile(named, "folio", BUCKET);
        const res = await fetch("/api/admin/folio/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category, album, imageUrl, width, height }),
        });
        if (!res.ok) throw new Error((await res.json()).error ?? "사진을 등록하지 못했습니다.");
        done++;
      }
    } catch (err) {
      setError(
        `${done}장 올린 뒤 멈췄습니다: ${err instanceof Error ? err.message : "알 수 없는 오류"}. 남은 사진을 다시 선택해 주세요.`,
      );
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    }
  }

  async function patch(id: string, data: Partial<Photo>) {
    setBusyId(id);
    setError(null);
    const res = await fetch(`/api/admin/folio/photos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) setError("저장하지 못했습니다. 다시 시도해 주세요.");
    setBusyId(null);
    router.refresh();
  }

  async function reorder(ids: string[]) {
    setError(null);
    const res = await fetch("/api/admin/folio/photos/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) setError("순서를 바꾸지 못했습니다. 다시 시도해 주세요.");
    router.refresh();
  }

  function move(index: number, to: number) {
    if (to < 0 || to >= list.length) return;
    const ids = list.map((p) => p.id);
    const [id] = ids.splice(index, 1);
    ids.splice(to, 0, id);
    reorder(ids);
  }

  async function remove(photo: Photo) {
    if (!window.confirm("이 사진을 삭제할까요? 되돌릴 수 없습니다.")) return;
    setBusyId(photo.id);
    const res = await fetch(`/api/admin/folio/photos/${photo.id}`, { method: "DELETE" });
    if (!res.ok) setError("삭제하지 못했습니다. 다시 시도해 주세요.");
    setBusyId(null);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {FOLIO_CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className={`cursor-pointer border px-4 py-2 text-sm ${
              category === c.key ? "border-ink bg-ink text-[color:var(--color-base)]" : "border-line-strong text-ink-muted hover:text-ink"
            }`}
          >
            {c.label} {photos.filter((p) => p.category === c.key).length}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 border border-line p-4">
        <span className="text-xs text-ink-muted">사진 올리기 (여러 장 선택 가능)</span>
        <div className="flex flex-wrap items-center gap-3">
          <input
            list="folio-albums"
            value={album}
            onChange={(e) => setAlbum(e.target.value)}
            placeholder="분류 (예: 스냅, 기업, 웰니스) — 비워도 됩니다"
            className={`${field} max-w-xs !py-2.5 !text-sm`}
          />
          <datalist id="folio-albums">
            {albums.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={progress !== null}
            className="cursor-pointer border border-ink px-5 py-2.5 text-sm hover:bg-ink hover:text-[color:var(--color-base)] disabled:opacity-40"
          >
            {progress ?? "사진 선택"}
          </button>
          <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
        </div>
        <p className="text-xs text-ink-faint">
          올린 사진은 긴 변 2400px로 자동 축소됩니다. 분류는 사진 페이지의 필터 버튼이 됩니다.
        </p>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <p className="text-xs text-ink-faint">
        첫 화면: 메인 맨 위 슬라이드에 사용 / 메인 노출: 메인의 분야별 가로 스크롤 구간에 사용 (분야당 6~8장 권장) /
        공개를 끄면 사이트에서 숨겨집니다.
      </p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((photo, i) => (
          <div
            key={photo.id}
            className={`flex flex-col gap-2 border border-line p-2 ${busyId === photo.id ? "opacity-50" : ""} ${photo.active ? "" : "bg-base-elevated"}`}
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-base-elevated">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.imageUrl} alt="" loading="lazy" className={`h-full w-full object-cover ${photo.active ? "" : "opacity-40"}`} />
              <span className="absolute top-1 left-1 bg-base/80 px-1.5 py-0.5 text-[10px] text-ink-muted">{i + 1}</span>
            </div>
            <input
              defaultValue={photo.album}
              key={`a-${photo.id}-${photo.album}`}
              placeholder="분류"
              onBlur={(e) => e.target.value.trim() !== photo.album && patch(photo.id, { album: e.target.value })}
              className={field}
            />
            <input
              defaultValue={photo.title}
              key={`t-${photo.id}-${photo.title}`}
              placeholder="제목 (크게 볼 때 표시)"
              onBlur={(e) => e.target.value.trim() !== photo.title && patch(photo.id, { title: e.target.value })}
              className={field}
            />
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
              <label className="flex cursor-pointer items-center gap-1">
                <input type="checkbox" checked={photo.hero} onChange={(e) => patch(photo.id, { hero: e.target.checked })} />
                첫 화면
              </label>
              <label className="flex cursor-pointer items-center gap-1">
                <input type="checkbox" checked={photo.featured} onChange={(e) => patch(photo.id, { featured: e.target.checked })} />
                메인 노출
              </label>
              <label className="flex cursor-pointer items-center gap-1">
                <input type="checkbox" checked={photo.active} onChange={(e) => patch(photo.id, { active: e.target.checked })} />
                공개
              </label>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex gap-0.5">
                <button onClick={() => move(i, 0)} disabled={i === 0} title="맨 앞으로" className="cursor-pointer px-1.5 py-1 text-ink-muted hover:text-ink disabled:opacity-30">
                  ⇤
                </button>
                <button onClick={() => move(i, i - 1)} disabled={i === 0} title="앞으로" className="cursor-pointer px-1.5 py-1 text-ink-muted hover:text-ink disabled:opacity-30">
                  ←
                </button>
                <button onClick={() => move(i, i + 1)} disabled={i === list.length - 1} title="뒤로" className="cursor-pointer px-1.5 py-1 text-ink-muted hover:text-ink disabled:opacity-30">
                  →
                </button>
              </div>
              <button onClick={() => remove(photo)} className="cursor-pointer px-1.5 py-1 text-ink-faint hover:text-red-400">
                삭제
              </button>
            </div>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="border border-line px-4 py-6 text-sm text-ink-faint">이 분야에 올린 사진이 없습니다. 위에서 사진을 선택해 올려주세요.</p>}
    </div>
  );
}
