"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type XmasTreeRow = {
  id: string;
  name: string;
  greeting: string;
  cardCount: number;
  failedLoginCount: number;
  lockedUntil: string | null;
  createdAt: string;
};

export function XmasTreeManager({ trees }: { trees: XmasTreeRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  // 잠김 표시는 화면을 연 시점 기준으로 한 번만 계산한다.
  const [openedAt] = useState(() => Date.now());

  const filtered = trees.filter((t) => t.name.toLowerCase().includes(query.trim().toLowerCase()));

  async function resetPin(id: string, name: string) {
    if (!confirm(`'${name}' 트리의 비밀번호를 0000으로 초기화할까요?`)) return;
    const res = await fetch(`/api/admin/xmas/trees/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetPin: true }),
    });
    setMessage(res.ok ? `'${name}' 비밀번호를 0000으로 바꿨어요. 본인에게 알려주세요.` : "초기화하지 못했어요. 다시 시도해주세요.");
    router.refresh();
  }

  async function deleteTree(id: string, name: string, cardCount: number) {
    if (!confirm(`'${name}' 트리를 삭제할까요? 달린 카드 ${cardCount}장도 함께 사라지고 되돌릴 수 없어요.`)) return;
    const res = await fetch(`/api/admin/xmas/trees/${id}`, { method: "DELETE" });
    setMessage(res.ok ? `'${name}' 트리를 삭제했어요.` : "삭제하지 못했어요. 다시 시도해주세요.");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <input
        placeholder="이름 검색"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full max-w-xs border border-line-strong bg-transparent px-3 py-2 text-sm outline-none placeholder:text-ink-faint"
      />
      {message && <p className="border border-line px-4 py-3 text-sm">{message}</p>}
      {filtered.length === 0 ? (
        <p className="border border-line px-4 py-6 text-sm text-ink-faint">트리가 없어요.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((t) => {
            const locked = t.lockedUntil !== null && new Date(t.lockedUntil).getTime() > openedAt;
            return (
              <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 border border-line p-4 text-sm">
                <div className="flex min-w-0 flex-col">
                  <span className="font-semibold">
                    {t.name}
                    {locked && (
                      <span className="ml-2 border border-red-400 px-1.5 py-0.5 text-[10px] font-bold text-red-400 uppercase">잠김</span>
                    )}
                  </span>
                  <span className="text-xs text-ink-faint">
                    카드 {t.cardCount}장 · 로그인 실패 {t.failedLoginCount}회 ·{" "}
                    {new Date(t.createdAt).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Seoul" })} 생성
                    {t.greeting ? ` · “${t.greeting}”` : ""}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a href={`/running/christmas/${t.id}`} target="_blank" rel="noopener noreferrer" className="text-xs text-ink-muted hover:text-ink">
                    트리 보기
                  </a>
                  <button onClick={() => resetPin(t.id, t.name)} className="cursor-pointer text-xs text-ink-muted hover:text-ink">
                    비밀번호 초기화
                  </button>
                  <button onClick={() => deleteTree(t.id, t.name, t.cardCount)} className="cursor-pointer text-xs text-ink-faint hover:text-red-400">
                    삭제
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
