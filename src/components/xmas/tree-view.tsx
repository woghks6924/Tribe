"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTHOR_MAX, CARD_BODY_MAX, type OrnamentKind, type XmasPhase } from "@/lib/xmas/constants";
import { TREE_SLOTS } from "@/lib/xmas/geometry";
import type { CardView, TreeDetail } from "@/lib/xmas/server";
import { xmasFetch } from "@/components/xmas/api";
import { pad2, splitCountdown, useNow } from "@/components/xmas/hooks";
import { OrnamentPicker } from "@/components/xmas/look-fields";
import { BTN_GHOST, BTN_PRIMARY, ErrorLine, FieldLabel, XmasModal } from "@/components/xmas/modal";
import { OrnamentIcon } from "@/components/xmas/ornament";
import { EditTreeModal, LoginModal } from "@/components/xmas/owner-modals";
import { rememberTree } from "@/components/xmas/recent";
import { ShareModal } from "@/components/xmas/share-modal";
import { renderCardStory, renderTreeStory } from "@/components/xmas/story-image";
import { Snow } from "@/components/xmas/snow";
import { TreeArt } from "@/components/xmas/tree-art";

type Props = {
  tree: TreeDetail;
  phase: XmasPhase;
  revealAt: number;
  serverNow: number;
  isOwner: boolean;
  alreadyWrote: boolean;
  justCreated: boolean;
};

const AUTHOR_KEY = "xmas-author-name";

function WriteCardModal({
  tree,
  revealed,
  onClose,
  onDone,
}: {
  tree: TreeDetail;
  revealed: boolean;
  onClose: () => void;
  onDone: (cardId: string) => void;
}) {
  const [authorName, setAuthorName] = useState(() => {
    try {
      return window.localStorage.getItem(AUTHOR_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [body, setBody] = useState("");
  const [ornament, setOrnament] = useState<OrnamentKind>("ball-red");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!authorName.trim()) {
      setError("보내는 사람 이름을 적어주세요.");
      return;
    }
    if (!body.trim()) {
      setError("카드 내용을 적어주세요.");
      return;
    }
    if (pin && !/^\d{4}$/.test(pin)) {
      setError("카드 비밀번호는 숫자 4자리로 적거나 비워두세요.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await xmasFetch<{ id: string }>(`/api/xmas/trees/${tree.id}/cards`, "POST", {
      authorName: authorName.trim(),
      body,
      ornament,
      pin,
    });
    if (!res.ok) {
      setBusy(false);
      setError(res.error);
      return;
    }
    try {
      window.localStorage.setItem(AUTHOR_KEY, authorName.trim());
    } catch {
      // 저장이 막힌 브라우저에서는 이름 기억만 건너뛴다.
    }
    onDone(res.data.id);
  }

  return (
    <XmasModal title="카드 달기" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="-mt-2 text-sm text-(--x-muted)">
          <b className="text-(--x-ink)">{tree.name}</b>의 트리에 답니다.{" "}
          {revealed ? "지금 달면 바로 읽을 수 있어요." : "내용은 12월 25일 0시에 열려요."}
        </p>
        <div>
          <FieldLabel>오너먼트</FieldLabel>
          <OrnamentPicker value={ornament} onChange={setOrnament} />
        </div>
        <label className="block">
          <FieldLabel>보내는 사람</FieldLabel>
          <input
            className="xmas-input"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            maxLength={AUTHOR_MAX}
            placeholder="내 이름"
            autoComplete="off"
          />
        </label>
        <label className="block">
          <FieldLabel>
            카드 · {body.length}/{CARD_BODY_MAX}
          </FieldLabel>
          <textarea
            className="xmas-input xmas-hand min-h-36 resize-none text-2xl leading-8"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={CARD_BODY_MAX}
            placeholder="올 한 해 같이 달려서 좋았어요."
          />
        </label>
        <label className="block">
          <FieldLabel>카드 비밀번호 (선택 · 숫자 4자리)</FieldLabel>
          <input
            className="xmas-input tracking-[0.5em]"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            type="password"
            autoComplete="off"
            placeholder="••••"
            maxLength={4}
            aria-label="카드 비밀번호 숫자 4자리 (선택)"
          />
          <span className="mt-1.5 block text-xs leading-relaxed text-(--x-faint)">
            넣어두면 나중에 다른 기기에서도 내 카드를 지울 수 있어요. 지운 뒤에는 다시 달 수 있어요.
          </span>
        </label>
        <p className="text-xs leading-relaxed text-(--x-faint)">
          카드는 열린 뒤 누구나 읽을 수 있어요. 한 트리에 한 장만 달 수 있고, 달고 나면 고칠 수 없어요.
        </p>
        <ErrorLine>{error}</ErrorLine>
        <button type="submit" disabled={busy} className={BTN_PRIMARY}>
          {busy ? "다는 중…" : "트리에 달기"}
        </button>
      </form>
    </XmasModal>
  );
}

function CardModal({
  card,
  treeName,
  isOwner,
  onClose,
  onDeleted,
  onShare,
}: {
  card: CardView;
  treeName: string;
  isOwner: boolean;
  onShare: () => void;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // 주인이거나 이 브라우저로 단 카드면 바로, 아니면 카드 비밀번호로 지운다.
  const direct = isOwner || card.mine;

  async function remove(withPin?: string) {
    setBusy(true);
    setError("");
    const res = await xmasFetch(`/api/xmas/cards/${card.id}`, "DELETE", withPin ? { pin: withPin } : undefined);
    if (!res.ok) {
      setBusy(false);
      setPin("");
      setError(res.error);
      return;
    }
    onDeleted();
  }

  return (
    <XmasModal onClose={onClose}>
      <div className="flex flex-col items-center gap-4 pb-2">
        {card.body !== null ? (
          <div className="xmas-card-flip xmas-paper w-full px-6 pt-8 pb-6 shadow-2xl">
            <p className="xmas-label mb-3 text-black/50">To. {treeName}</p>
            <p className="xmas-hand min-h-32 text-[26px] leading-8 break-words whitespace-pre-wrap">{card.body}</p>
            <p className="mt-6 flex items-center justify-end gap-2 text-right">
              <span className="xmas-hand text-2xl">From. {card.authorName}</span>
              <span data-xmas-card-icon className="inline-flex">
                <OrnamentIcon kind={card.ornament} size={28} />
              </span>
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-3 border border-dashed border-(--x-line) px-6 py-10 text-center">
            <OrnamentIcon kind={card.ornament} size={64} />
            <p className="text-lg font-extrabold">From. {card.authorName}</p>
            <p className="text-sm leading-relaxed text-(--x-muted)">
              12월 25일 0시에 열려요.
              <span className="block text-xs text-(--x-faint)">그 전에는 트리 주인도 읽을 수 없어요.</span>
            </p>
          </div>
        )}

        <ErrorLine>{error}</ErrorLine>

        {card.body !== null && (
          <button type="button" onClick={onShare} className={`${BTN_GHOST} w-full py-2.5`}>
            이 카드 이미지로 공유
          </button>
        )}

        {direct ? (
          confirm ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-(--x-muted)">{isOwner ? "이 카드를 뗄까요?" : "내 카드를 지울까요?"} 되돌릴 수 없어요.</span>
              <button type="button" onClick={() => remove()} disabled={busy} className="cursor-pointer bg-(--x-red) px-3 py-1.5 text-xs font-bold text-white">
                {isOwner ? "떼기" : "지우기"}
              </button>
              <button type="button" onClick={() => setConfirm(false)} className="cursor-pointer border border-(--x-line) px-3 py-1.5 text-xs font-bold">
                취소
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className="cursor-pointer text-xs text-(--x-faint) underline underline-offset-4 hover:text-(--x-ink)">
              {isOwner ? "카드 떼기" : "내 카드 지우기"}
            </button>
          )
        ) : card.hasPin ? (
          pinOpen ? (
            <form
              className="flex w-full items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (/^\d{4}$/.test(pin)) remove(pin);
                else setError("카드 비밀번호 4자리를 입력해주세요.");
              }}
            >
              <input
                className="xmas-input flex-1 py-2 tracking-[0.5em]"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                inputMode="numeric"
                type="password"
                autoComplete="off"
                placeholder="••••"
                maxLength={4}
                autoFocus
                aria-label="카드 비밀번호 숫자 4자리"
              />
              <button type="submit" disabled={busy} className="cursor-pointer bg-(--x-red) px-4 py-2.5 text-xs font-bold whitespace-nowrap text-white">
                지우기
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => setPinOpen(true)} className="cursor-pointer text-xs text-(--x-faint) underline underline-offset-4 hover:text-(--x-ink)">
              내가 쓴 카드예요 · 비밀번호로 지우기
            </button>
          )
        ) : null}
      </div>
    </XmasModal>
  );
}

export function XmasTreeView({ tree, phase, revealAt, serverNow, isOwner, alreadyWrote, justCreated }: Props) {
  const router = useRouter();
  const now = useNow(serverNow);
  const [modal, setModal] = useState<null | "write" | "login" | "edit">(null);
  const treeBoxRef = useRef<HTMLDivElement>(null);
  // 공유 창: "tree"면 트리 이미지, 그 외 문자열이면 그 id의 카드 이미지
  const [shareTarget, setShareTarget] = useState<null | "tree" | string>(null);
  const [shareUrl, setShareUrl] = useState("");
  // 트리를 막 만든 직후 자동으로 뜬 공유 창에만 '링크를 저장해 두세요' 안내를 붙인다.
  const [shareNotice, setShareNotice] = useState(false);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [newCardId, setNewCardId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ key: number; text: string } | null>(
    justCreated ? { key: 0, text: "트리를 만들었어요. 링크를 공유해보세요." } : null,
  );

  const revealed = phase === "open";
  const closed = phase === "closed";
  // 트리에는 최근 카드만 오너먼트로 건다(자리 수만큼). 전체 카드는 아래 목록에 있다.
  const onTree = tree.cards.slice(-TREE_SLOTS);
  const overflow = tree.cards.length - onTree.length;
  const openCard = tree.cards.find((c) => c.id === openCardId) ?? null;
  const t = splitCountdown(revealAt - now);

  const showToast = (text: string) => setToast({ key: Date.now(), text });

  // 들른 트리를 이 브라우저에 기억해 둔다(첫 화면의 '최근 들른 트리').
  useEffect(() => {
    rememberTree({ id: tree.id, name: tree.name });
  }, [tree.id, tree.name]);

  const expired = phase === "before" && now >= revealAt;
  useEffect(() => {
    if (!expired) return;
    const id = window.setTimeout(() => router.refresh(), 1500);
    return () => window.clearTimeout(id);
  }, [expired, router]);

  function openShare(target: "tree" | string) {
    setShareUrl(`${window.location.origin}/running/christmas/${tree.id}`);
    setShareNotice(false);
    setShareTarget(target);
  }
  const share = () => openShare("tree");

  // 트리를 막 만들었으면 공유 창을 바로 띄워 링크를 알리게 한다.
  useEffect(() => {
    if (!justCreated) return;
    const id = window.setTimeout(() => {
      setShareUrl(`${window.location.origin}/running/christmas/${tree.id}`);
      setShareNotice(true);
      setShareTarget("tree");
    }, 1200);
    return () => window.clearTimeout(id);
  }, [justCreated, tree.id]);

  const showResult = revealed && tree.cards.length > 0;
  const shareCard = shareTarget && shareTarget !== "tree" ? (tree.cards.find((c) => c.id === shareTarget) ?? null) : null;

  const renderShareImage = useCallback(async () => {
    const svg = treeBoxRef.current?.querySelector("svg") ?? null;
    const root = treeBoxRef.current?.closest<HTMLElement>(".xmas-root") ?? null;
    if (!svg || !root) throw new Error("tree not ready");
    if (shareCard && shareCard.body !== null) {
      return renderCardStory({
        root,
        treeName: tree.name,
        author: shareCard.authorName,
        body: shareCard.body,
        ornamentSvg: document.querySelector<SVGSVGElement>("[data-xmas-card-icon] svg"),
      });
    }
    return renderTreeStory({
      svg,
      root,
      name: tree.name,
      mode: showResult ? "result" : "ask",
      cardCount: tree.cards.length,
      senders: tree.cards.map((c) => c.authorName),
    });
  }, [shareCard, showResult, tree.name, tree.cards]);

  async function logout() {
    await xmasFetch("/api/xmas/logout", "POST");
    router.refresh();
  }

  return (
    <div
      className="relative min-h-svh pb-32"
      style={{
        background:
          "radial-gradient(70% 40% at 50% 0%, rgba(47,125,98,0.3), transparent 70%), radial-gradient(50% 30% at 100% 100%, rgba(232,68,46,0.16), transparent 70%)",
      }}
    >
      <Snow density={0.8} />

      <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <Link href="/running/christmas" className="xmas-label border border-(--x-line) px-3 py-2 hover:border-(--x-ink)">
          ← TRI.BE-MAS
        </Link>
        {isOwner ? (
          <button type="button" onClick={logout} className="xmas-label cursor-pointer text-(--x-faint) hover:text-(--x-ink)">
            나가기
          </button>
        ) : (
          !closed && (
            <button type="button" onClick={() => setModal("login")} className="xmas-label cursor-pointer text-(--x-faint) hover:text-(--x-ink)">
              내 트리 열기
            </button>
          )
        )}
      </header>

      <main className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pt-8 sm:pt-10 lg:flex-row lg:items-start lg:gap-12">
        <div className="flex w-full flex-col items-center text-center lg:sticky lg:top-10 lg:w-[46%]">
          <span className="xmas-label xmas-rise text-(--x-red)">{isOwner ? "My tree" : "Tree of"}</span>
          <h1 className="xmas-rise mt-1 text-5xl leading-none font-black tracking-tight break-all sm:text-7xl" style={{ animationDelay: "80ms" }}>
            {tree.name}
            <span className="xmas-serif ml-1 text-[0.6em] text-(--x-gold)">’s tree</span>
          </h1>
          {tree.greeting && (
            <p className="xmas-rise mt-3 max-w-sm text-[16px] leading-snug text-(--x-muted)" style={{ animationDelay: "160ms" }}>
              “{tree.greeting}”
            </p>
          )}

          <div ref={treeBoxRef} className="relative mt-4 w-full max-w-[420px]">
            <TreeArt
              look={tree}
              ornaments={onTree.map((c) => ({ id: c.id, kind: c.ornament, label: `${c.authorName}의 카드` }))}
              onOrnamentClick={setOpenCardId}
              highlightId={newCardId}
              animateIn
              className="xmas-sway h-auto w-full overflow-visible"
              title={`${tree.name}의 트리`}
            />
          </div>

          <p className="xmas-label mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-(--x-muted)">
            <span>
              {tree.cards.length} cards
            </span>
            <span aria-hidden>·</span>
            {closed ? (
              <span>Closed</span>
            ) : revealed ? (
              <span className="text-(--x-gold)">Cards are open</span>
            ) : (
              <span className="tabular-nums" role="timer">
                Open in {t.d > 0 ? `${t.d}d ` : ""}
                {pad2(t.h)}:{pad2(t.m)}:{pad2(t.s)}
              </span>
            )}
          </p>
          {overflow > 0 && (
            <p className="mt-1.5 text-xs text-(--x-faint)">
              트리에는 최근 {TREE_SLOTS}장만 걸려요. 카드 {tree.cards.length}장 전부는 아래에서 볼 수 있어요.
            </p>
          )}
        </div>

        <div className="mt-10 flex w-full flex-col gap-6 lg:mt-24 lg:w-[54%]">
          {tree.cards.length === 0 ? (
            <div className="border border-dashed border-(--x-line) px-5 py-10 text-center">
              <p className="text-lg font-extrabold">아직 카드가 없어요</p>
              <p className="mt-1 text-sm text-(--x-muted)">
                {isOwner ? "공유 버튼으로 링크를 보내 카드를 받아보세요." : `${tree.name}님에게 첫 번째 카드를 달아주세요.`}
              </p>
            </div>
          ) : revealed ? (
            <section>
              <h2 className="xmas-display mb-4 text-4xl">
                Cards <span className="xmas-serif text-(--x-gold)">opened</span>
              </h2>
              <ul className="columns-1 gap-3 sm:columns-2">
                {tree.cards.map((c, i) => (
                  <li key={c.id} className="mb-3 break-inside-avoid">
                    <button
                      type="button"
                      onClick={() => setOpenCardId(c.id)}
                      className="xmas-paper xmas-rise block w-full cursor-pointer px-5 pt-6 pb-4 text-left transition-transform duration-300 hover:-rotate-1 hover:scale-[1.02]"
                      style={{ animationDelay: `${Math.min(i, 12) * 70}ms` }}
                    >
                      <p className="xmas-hand line-clamp-6 text-2xl leading-8 break-words whitespace-pre-wrap">{c.body}</p>
                      <p className="mt-3 flex items-center justify-end gap-2">
                        <span className="xmas-hand text-xl">From. {c.authorName}</span>
                        <OrnamentIcon kind={c.ornament} size={22} />
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section>
              <h2 className="xmas-display mb-4 text-4xl">
                Sealed <span className="xmas-serif text-(--x-gold)">from</span>
              </h2>
              <ul className="flex flex-wrap gap-2">
                {tree.cards.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setOpenCardId(c.id)}
                      className="flex cursor-pointer items-center gap-2 border border-(--x-line) py-1.5 pr-3 pl-2 text-sm font-bold whitespace-nowrap hover:border-(--x-ink)"
                    >
                      <OrnamentIcon kind={c.ornament} size={22} />
                      {c.authorName}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-(--x-faint)">
                누가 달았는지만 보여요. 내용은 12월 25일 0시에 모두에게 열립니다.
              </p>
            </section>
          )}

          {isOwner && !closed && (
            <div className="flex flex-col gap-2 border border-(--x-line) bg-(--x-bg-2)/70 p-4">
              <span className="xmas-label text-(--x-gold)">내 트리</span>
              <p className="text-sm text-(--x-muted)">
                {revealed ? "오너먼트를 누르면 카드를 읽을 수 있어요." : "카드는 25일 0시에 열려요. 그때까지 링크를 공유해 카드를 모아보세요."}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setModal("edit")} className={`${BTN_GHOST} flex-1 py-2.5`}>
                  트리 꾸미기
                </button>
                <button type="button" onClick={share} className={`${BTN_GHOST} flex-1 py-2.5`}>
                  {showResult ? "결과 공유" : "공유하기"}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 하단 고정 버튼 */}
      {!closed && (
        <div className="fixed bottom-0 left-0 z-40 flex w-full justify-center bg-linear-to-t from-(--x-bg) via-(--x-bg)/90 to-transparent px-5 pt-10 pb-[max(16px,env(safe-area-inset-bottom))]">
          <div className="flex w-full max-w-md gap-2">
            <button type="button" onClick={() => setModal("write")} disabled={alreadyWrote} className={`${BTN_PRIMARY} flex-1`}>
              {alreadyWrote ? "카드를 달았어요" : "카드 달기"}
            </button>
            <button type="button" onClick={share} className={`${BTN_GHOST} bg-(--x-bg)`} aria-label="공유">
              공유
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div
          key={toast.key}
          role="status"
          className="xmas-toast pointer-events-none fixed bottom-28 left-1/2 z-50 w-max max-w-[90vw] bg-(--x-ink) px-4 py-2.5 text-center text-sm font-bold text-(--x-bg)"
        >
          {toast.text}
        </div>
      )}

      {modal === "write" && (
        <WriteCardModal
          tree={tree}
          revealed={revealed}
          onClose={() => setModal(null)}
          onDone={(id) => {
            setModal(null);
            setNewCardId(id);
            showToast(revealed ? "카드를 달았어요." : "카드를 달았어요. 25일에 열려요.");
            router.refresh();
          }}
        />
      )}
      {modal === "login" && (
        <LoginModal
          fixedName={tree.name}
          onClose={() => setModal(null)}
          onDone={() => {
            setModal(null);
            showToast("내 트리에 들어왔어요.");
            router.refresh();
          }}
        />
      )}
      {shareTarget && (
        <ShareModal
          title={shareCard ? "카드 공유하기" : showResult ? "결과 공유하기" : "트리 공유하기"}
          render={renderShareImage}
          url={shareUrl}
          shareText={
            showResult ? `${tree.name}의 크리스마스 트리에 카드가 ${tree.cards.length}장 달렸어요` : `${tree.name}의 크리스마스 트리에 카드를 달아주세요`
          }
          fileName={shareCard ? "tribe-mas-card.png" : "tribe-mas-tree.png"}
          notice={shareNotice ? "이름과 비밀번호는 다시 찾을 수 없어요. 이 링크를 저장해 두세요." : undefined}
          onClose={() => setShareTarget(null)}
        />
      )}
      {modal === "edit" && (
        <EditTreeModal
          treeId={tree.id}
          initial={{ style: tree.style, topper: tree.topper, lights: tree.lights, ornament: tree.ornament, greeting: tree.greeting }}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            showToast("저장했어요.");
            router.refresh();
          }}
        />
      )}
      {openCard && (
        <CardModal
          card={openCard}
          treeName={tree.name}
          isOwner={isOwner}
          onClose={() => setOpenCardId(null)}
          onShare={() => openShare(openCard.id)}
          onDeleted={() => {
            setOpenCardId(null);
            showToast(isOwner ? "카드를 뗐어요." : "카드를 지웠어요.");
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
