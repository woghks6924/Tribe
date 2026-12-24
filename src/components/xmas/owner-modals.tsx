"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NAME_MAX, NAME_MIN } from "@/lib/xmas/constants";
import { xmasFetch } from "@/components/xmas/api";
import { LookFields, type LookDraft } from "@/components/xmas/look-fields";
import { BTN_GHOST, BTN_PRIMARY, ErrorLine, FieldLabel, XmasModal } from "@/components/xmas/modal";

const DEFAULT_DRAFT: LookDraft = { style: "pine", topper: "star", lights: "warm", ornament: "ball-red", greeting: "" };

function PinInput({ value, onChange, autoFocus }: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  return (
    <input
      className="xmas-input tracking-[0.5em]"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
      inputMode="numeric"
      pattern="\d{4}"
      type="password"
      autoComplete="off"
      placeholder="••••"
      maxLength={4}
      autoFocus={autoFocus}
      aria-label="비밀번호 숫자 4자리"
    />
  );
}

// 내 트리 만들기 — 이름 + 비밀번호 4자리 + 꾸미기.
export function CreateTreeModal({ onClose, onSwitchToLogin }: { onClose: () => void; onSwitchToLogin: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [draft, setDraft] = useState<LookDraft>(DEFAULT_DRAFT);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < NAME_MIN || trimmed.length > NAME_MAX) {
      setError(`이름은 ${NAME_MIN}~${NAME_MAX}자로 적어주세요.`);
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError("비밀번호는 숫자 4자리로 정해주세요.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await xmasFetch<{ id: string }>("/api/xmas/trees", "POST", { name: trimmed, pin, ...draft });
    if (!res.ok) {
      setBusy(false);
      setError(res.error);
      return;
    }
    router.push(`/running/christmas/${res.data.id}?new=1`);
  }

  return (
    <XmasModal title="내 트리 만들기" onClose={onClose} wide>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <FieldLabel>이름 (크루에서 부르는 이름)</FieldLabel>
            <input
              className="xmas-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={NAME_MAX}
              placeholder="예) 재환"
              autoComplete="off"
              autoFocus
            />
          </label>
          <label className="block">
            <FieldLabel>비밀번호 (숫자 4자리)</FieldLabel>
            <PinInput value={pin} onChange={setPin} />
          </label>
        </div>
        <p className="-mt-2 text-xs leading-relaxed text-(--x-faint)">
          이름과 비밀번호는 나중에 트리를 고칠 때 씁니다. 다른 곳에서 쓰는 비밀번호는 피해주세요.
        </p>
        <div className="border-t border-(--x-line) pt-5">
          <LookFields draft={draft} onChange={setDraft} />
        </div>
        <ErrorLine>{error}</ErrorLine>
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button type="submit" disabled={busy} className={`${BTN_PRIMARY} flex-1`}>
            {busy ? "만드는 중…" : "트리 만들기"}
          </button>
          <button type="button" onClick={onSwitchToLogin} className={`${BTN_GHOST} flex-1`}>
            이미 만들었어요
          </button>
        </div>
      </form>
    </XmasModal>
  );
}

// 내 트리 열기 — fixedName이 있으면 그 트리의 비밀번호만 묻는다.
export function LoginModal({
  onClose,
  fixedName,
  onDone,
}: {
  onClose: () => void;
  fixedName?: string;
  onDone?: (id: string) => void;
}) {
  const router = useRouter();
  const [name, setName] = useState(fixedName ?? "");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^\d{4}$/.test(pin)) {
      setError("이름과 비밀번호 4자리를 입력해주세요.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await xmasFetch<{ id: string }>("/api/xmas/login", "POST", { name: name.trim(), pin });
    if (!res.ok) {
      setBusy(false);
      setPin("");
      setError(res.error);
      return;
    }
    if (onDone) {
      onDone(res.data.id);
    } else {
      router.push(`/running/christmas/${res.data.id}`);
    }
  }

  return (
    <XmasModal title="내 트리 열기" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {fixedName ? (
          <p className="text-sm text-(--x-muted)">
            <b className="text-(--x-ink)">{fixedName}</b> 트리의 비밀번호를 입력해주세요.
          </p>
        ) : (
          <label className="block">
            <FieldLabel>이름</FieldLabel>
            <input
              className="xmas-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={NAME_MAX}
              autoComplete="off"
              autoFocus
            />
          </label>
        )}
        <label className="block">
          <FieldLabel>비밀번호 (숫자 4자리)</FieldLabel>
          <PinInput value={pin} onChange={setPin} autoFocus={Boolean(fixedName)} />
        </label>
        <ErrorLine>{error}</ErrorLine>
        <button type="submit" disabled={busy} className={BTN_PRIMARY}>
          {busy ? "확인 중…" : "들어가기"}
        </button>
      </form>
    </XmasModal>
  );
}

// 트리 꾸미기 수정 + 삭제 (주인만)
export function EditTreeModal({
  treeId,
  initial,
  onClose,
  onSaved,
}: {
  treeId: string;
  initial: LookDraft;
  onClose: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<LookDraft>(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await xmasFetch(`/api/xmas/trees/${treeId}`, "PATCH", draft);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onSaved();
  }

  async function remove() {
    setBusy(true);
    const res = await xmasFetch(`/api/xmas/trees/${treeId}`, "DELETE");
    if (!res.ok) {
      setBusy(false);
      setError(res.error);
      return;
    }
    router.push("/running/christmas");
    router.refresh();
  }

  return (
    <XmasModal title="트리 꾸미기" onClose={onClose} wide>
      <form onSubmit={save} className="flex flex-col gap-5">
        <LookFields draft={draft} onChange={setDraft} />
        <ErrorLine>{error}</ErrorLine>
        <button type="submit" disabled={busy} className={BTN_PRIMARY}>
          {busy ? "저장 중…" : "저장"}
        </button>
        <div className="border-t border-(--x-line) pt-4 text-center">
          {confirmDelete ? (
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm text-(--x-muted)">트리와 받은 카드가 모두 지워지고 되돌릴 수 없어요.</p>
              <div className="flex gap-2">
                <button type="button" onClick={remove} disabled={busy} className="cursor-pointer bg-(--x-red) px-4 py-2 text-xs font-bold tracking-[0.08em] text-white">
                  정말 지우기
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="cursor-pointer border border-(--x-line) px-4 py-2 text-xs font-bold tracking-[0.08em]">
                  취소
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmDelete(true)} className="cursor-pointer text-xs text-(--x-faint) underline underline-offset-4 hover:text-(--x-ink)">
              트리 지우기
            </button>
          )}
        </div>
      </form>
    </XmasModal>
  );
}
