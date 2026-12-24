"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadLargeFile } from "@/lib/supabase-browser";
import type { FolioSettingsData } from "@/lib/folio-shared";

const field =
  "w-full border border-line-strong bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-ink-faint focus:border-ink";

export function FolioSettingsForm({ settings }: { settings: FolioSettingsData }) {
  const router = useRouter();
  const videoRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const set = <K extends keyof FolioSettingsData>(key: K, value: FolioSettingsData[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setMessage(null);
  };

  async function handleVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      set("heroVideoUrl", await uploadLargeFile(file, "folio", "studio-portfolio"));
      setMessage({ ok: true, text: "영상을 올렸습니다. 저장을 눌러야 메인에 적용됩니다." });
    } catch (err) {
      setMessage({ ok: false, text: `영상을 올리지 못했습니다: ${err instanceof Error ? err.message : "알 수 없는 오류"}` });
    } finally {
      setUploading(false);
      if (videoRef.current) videoRef.current.value = "";
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/folio/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      setMessage({ ok: false, text: (await res.json().catch(() => ({}))).error ?? "저장하지 못했습니다." });
      return;
    }
    setMessage({ ok: true, text: "저장했습니다." });
    router.refresh();
  }

  const text = (key: keyof FolioSettingsData, label: string, help?: string) => (
    <label className="flex flex-col gap-1.5 text-xs text-ink-muted">
      {label}
      <input value={form[key]} onChange={(e) => set(key, e.target.value)} className={field} />
      {help && <span className="text-ink-faint">{help}</span>}
    </label>
  );
  const area = (key: keyof FolioSettingsData, label: string, rows: number, help?: string) => (
    <label className="flex flex-col gap-1.5 text-xs text-ink-muted">
      {label}
      <textarea value={form[key]} onChange={(e) => set(key, e.target.value)} rows={rows} className={`${field} resize-y`} />
      {help && <span className="text-ink-faint">{help}</span>}
    </label>
  );

  return (
    <form onSubmit={save} className="flex max-w-2xl flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-extrabold">메인 화면</h2>
        {text("artistName", "작가 이름", "메뉴와 첫 화면에 크게 표시됩니다.")}
        {area("tagline", "첫 화면 문구", 2)}
        {area("intro", "스크롤 후 소개 문구", 2)}
        <div className="flex flex-col gap-2 text-xs text-ink-muted">
          첫 화면 영상 (선택)
          {form.heroVideoUrl ? (
            <div className="flex flex-col gap-2">
              <video src={form.heroVideoUrl} muted controls className="max-h-48 w-fit border border-line" />
              <button type="button" onClick={() => set("heroVideoUrl", "")} className="w-fit cursor-pointer text-ink-faint hover:text-red-400">
                영상 빼고 사진 슬라이드로 되돌리기
              </button>
            </div>
          ) : (
            <span className="text-ink-faint">영상이 없으면 사진 관리에서 「첫 화면」으로 표시한 사진이 슬라이드로 나옵니다.</span>
          )}
          <button
            type="button"
            onClick={() => videoRef.current?.click()}
            disabled={uploading}
            className="w-fit cursor-pointer border border-line-strong px-4 py-2 text-sm text-ink hover:border-ink disabled:opacity-40"
          >
            {uploading ? "올리는 중" : form.heroVideoUrl ? "다른 영상으로 바꾸기" : "영상 올리기"}
          </button>
          <input ref={videoRef} type="file" accept="video/mp4,video/webm" onChange={handleVideo} className="hidden" />
          <span className="text-ink-faint">소리 없이 반복 재생됩니다. 10~20초, 20MB 이하의 가로 영상을 권장합니다.</span>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-extrabold">연락처</h2>
        {text("instagramHandle", "인스타그램 ID (DM 받을 계정)", "@ 없이 입력")}
        {text("email", "메일 주소")}
        {text("kakaoUrl", "웨딩 문의용 카카오톡 채널 주소", "비우면 카카오톡 버튼이 사라집니다.")}
        {text("weddingInstagramHandle", "웨딩 인스타그램 ID")}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-extrabold">분야 소개</h2>
        {area("sportsBlurb", "스포츠", 2)}
        {area("weddingBlurb", "웨딩", 2)}
        {area("eventsBlurb", "행사", 2)}
        {area("clients", "함께한 곳", 4, "한 줄에 하나씩. 메인 맨 아래에 표시됩니다. 비우면 숨겨집니다.")}
      </section>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={saving} className="cursor-pointer bg-ink px-6 py-3 text-sm text-[color:var(--color-base)] disabled:opacity-40">
          {saving ? "저장 중" : "설정 저장"}
        </button>
        {message && <span className={`text-sm ${message.ok ? "text-ink-muted" : "text-red-400"}`}>{message.text}</span>}
      </div>
    </form>
  );
}
