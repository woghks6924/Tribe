"use client";

import { useState } from "react";
import { FOLIO_CATEGORIES, folioInstagramDmUrl } from "@/lib/folio-shared";

type Channel = "dm" | "mail";

export function FolioContactForm({
  initialCategory,
  instagramHandle,
  email,
  artistName,
}: {
  initialCategory: string;
  instagramHandle: string;
  email: string;
  artistName: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [shootDate, setShootDate] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // 사람에게는 안 보이는 칸. 채워져 있으면 자동 프로그램으로 본다.
  const [sending, setSending] = useState<Channel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Channel | null>(null);

  const categoryLabel = FOLIO_CATEGORIES.find((c) => c.key === category)?.label ?? "";

  function composeText() {
    return [
      `[${categoryLabel || "촬영"} 문의]`,
      `이름: ${name}`,
      `연락처: ${contact}`,
      shootDate ? `희망 날짜: ${shootDate}` : null,
      "",
      message,
    ]
      .filter((l) => l !== null)
      .join("\n");
  }

  async function send(channel: Channel) {
    setError(null);
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setError("이름, 연락처, 문의 내용을 적어주세요.");
      return;
    }
    const text = composeText();
    // 새 창은 버튼을 누른 순간에 열어야 브라우저가 막지 않는다.
    if (channel === "dm") {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // 복사가 막힌 브라우저에서는 아래 안내에서 직접 복사할 수 있다.
      }
      window.open(folioInstagramDmUrl(instagramHandle), "_blank", "noopener");
    } else {
      const subject = `[${categoryLabel || "촬영"} 문의] ${name}`;
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    }

    setSending(channel);
    try {
      const res = await fetch("/api/folio/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: category || null, name, contact, shootDate, message, channel, website }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "문의 내용을 저장하지 못했습니다. DM이나 메일은 그대로 보내실 수 있습니다.");
      }
    } catch {
      setError("문의 내용을 저장하지 못했습니다. DM이나 메일은 그대로 보내실 수 있습니다.");
    } finally {
      setSending(null);
      setSent(channel);
    }
  }

  return (
    <form className="flex flex-col gap-7" onSubmit={(e) => e.preventDefault()} noValidate>
      <label className="flex flex-col gap-1 text-sm">
        <span className="opacity-60">촬영 종류</span>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="folio-field">
          <option value="">아직 정하지 않았어요</option>
          {FOLIO_CATEGORIES.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-7 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="opacity-60">이름 또는 브랜드명</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" className="folio-field" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="opacity-60">답변받을 연락처</span>
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            maxLength={120}
            placeholder="인스타그램 ID, 전화번호 또는 메일"
            className="folio-field"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        <span className="opacity-60">희망 날짜 (선택)</span>
        <input
          value={shootDate}
          onChange={(e) => setShootDate(e.target.value)}
          maxLength={80}
          placeholder="예: 3월 14일 토요일 오후"
          className="folio-field"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="opacity-60">문의 내용</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          maxLength={2000}
          placeholder="장소, 인원, 필요한 결과물을 알려주세요."
          className="folio-field resize-y"
        />
      </label>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />

      {error && (
        <p role="alert" className="text-sm">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => send("dm")} disabled={sending !== null} className="folio-btn folio-btn-solid">
          인스타그램 DM으로 보내기
        </button>
        <button type="button" onClick={() => send("mail")} disabled={sending !== null} className="folio-btn">
          메일로 보내기
        </button>
      </div>

      {sent === "dm" && (
        <div role="status" className="border border-current/40 p-5 text-[15px] leading-[1.7]">
          <p className="font-semibold">문의 내용을 복사했습니다.</p>
          <p className="mt-1">
            새로 열린 인스타그램 대화창(@{instagramHandle})에 붙여넣고 전송해 주세요. 창이 열리지 않았다면 아래 내용을
            복사해 DM으로 보내주세요.
          </p>
          <textarea readOnly value={composeText()} rows={6} className="folio-field mt-3 text-sm" onFocus={(e) => e.target.select()} />
        </div>
      )}
      {sent === "mail" && (
        <p role="status" className="border border-current/40 p-5 text-[15px] leading-[1.7]">
          메일 앱에 문의 내용을 채워 두었습니다. 전송을 누르면 {artistName}에게 전달됩니다.
        </p>
      )}

      <p className="text-xs leading-[1.7] opacity-55">
        적어주신 이름, 연락처, 문의 내용은 답변과 일정 조율을 위해서만 저장하며, 요청하시면 바로 삭제합니다.
      </p>
    </form>
  );
}
