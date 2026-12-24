"use client";

import { useEffect, useState } from "react";
import { BTN_GHOST, BTN_PRIMARY, XmasModal } from "@/components/xmas/modal";
import { renderStoryImage } from "@/components/xmas/story-image";

type Props = {
  treeName: string;
  url: string;
  // 화면에 그려진 트리 SVG를 돌려준다(스토리 이미지에 그대로 쓴다).
  getSvg: () => SVGSVGElement | null;
  onClose: () => void;
};

// 공유 창 — 스토리용 이미지 저장 + 링크 복사. 스토리에 이미지를 올리고 링크 스티커에 붙여넣는 흐름.
export function ShareModal({ treeName, url, getSvg, onClose }: Props) {
  const [image, setImage] = useState<{ blob: Blob; src: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    let cancelled = false;
    let src = "";
    const svg = getSvg();
    const root = svg?.closest<HTMLElement>(".xmas-root") ?? null;
    if (!svg || !root) {
      Promise.resolve().then(() => !cancelled && setFailed(true));
      return;
    }
    renderStoryImage({ svg, root, name: treeName })
      .then((blob) => {
        if (cancelled) return;
        src = URL.createObjectURL(blob);
        setImage({ blob, src });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (src) URL.revokeObjectURL(src);
    };
  }, [getSvg, treeName]);

  async function saveImage() {
    if (!image) return;
    const file = new File([image.blob], "tribe-mas-tree.png", { type: "image/png" });
    try {
      // 폰에서는 공유 창(이미지 저장·인스타그램 등)이 열린다.
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // 사용자가 공유 창을 닫음
    }
    const a = document.createElement("a");
    a.href = image.src;
    a.download = "tribe-mas-tree.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setNote("저장이 안 되면 이미지를 길게 눌러 저장해주세요.");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNote("복사가 막혀 있어요. 아래 주소를 길게 눌러 복사해주세요.");
    }
  }

  async function shareLink() {
    try {
      await navigator.share({ title: "TRI.BE-MAS", text: `${treeName}의 크리스마스 트리에 카드를 달아주세요`, url });
    } catch {
      // 공유 창을 그냥 닫은 경우
    }
  }

  const canShareLink = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <XmasModal title="트리 공유하기" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="mx-auto flex aspect-[9/16] w-44 items-center justify-center overflow-hidden border border-(--x-line) bg-black/40">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.src} alt={`${treeName}의 트리 스토리 이미지`} className="h-full w-full object-cover" />
          ) : failed ? (
            <span className="px-3 text-center text-xs text-(--x-muted)">이 브라우저에서는 이미지를 만들 수 없어요. 링크만 공유해주세요.</span>
          ) : (
            <span className="xmas-ko xmas-dot text-lg text-(--x-muted)">그리는 중…</span>
          )}
        </div>

        <ol className="flex flex-col gap-1 text-sm leading-relaxed text-(--x-muted)">
          <li>
            <span className="xmas-serif mr-1.5 text-(--x-gold)">01</span>이미지를 저장하고
          </li>
          <li>
            <span className="xmas-serif mr-1.5 text-(--x-gold)">02</span>링크를 복사한 다음
          </li>
          <li>
            <span className="xmas-serif mr-1.5 text-(--x-gold)">03</span>인스타 스토리에 이미지를 올리고 링크 스티커에 붙여넣기
          </li>
        </ol>

        <div className="flex gap-2">
          <button type="button" onClick={saveImage} disabled={!image} className={`${BTN_PRIMARY} flex-1`}>
            이미지 저장
          </button>
          <button type="button" onClick={copyLink} className={`${BTN_GHOST} flex-1`}>
            {copied ? "복사했어요" : "링크 복사"}
          </button>
        </div>
        {canShareLink && (
          <button type="button" onClick={shareLink} className="cursor-pointer text-xs text-(--x-faint) underline underline-offset-4 hover:text-(--x-ink)">
            카카오톡 등 다른 앱으로 링크 보내기
          </button>
        )}

        <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="xmas-input text-xs" aria-label="트리 주소" />
        {note && <p className="text-xs text-(--x-gold)">{note}</p>}
      </div>
    </XmasModal>
  );
}
