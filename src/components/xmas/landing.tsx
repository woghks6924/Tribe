"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { OrnamentKind, XmasPhase } from "@/lib/xmas/constants";
import { FindTree } from "@/components/xmas/find-tree";
import { pad2, splitCountdown, useNow, useRevealOnScroll, useScrollFrame } from "@/components/xmas/hooks";
import { BTN_GHOST, BTN_PRIMARY } from "@/components/xmas/modal";
import { OrnamentIcon } from "@/components/xmas/ornament";
import { CreateTreeModal, LoginModal } from "@/components/xmas/owner-modals";
import { Snow } from "@/components/xmas/snow";
import { TreeArt } from "@/components/xmas/tree-art";

type Props = {
  stats: { trees: number; cards: number };
  phase: XmasPhase;
  revealAt: number;
  serverNow: number;
  myTree: { id: string; name: string } | null;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const GARLAND_COLORS = ["#ffd58a", "#e8442e", "#ffd58a", "#3fa796"];

function Chars({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span aria-label={text}>
      {text.split("").map((ch, i) => (
        <span key={i} aria-hidden className="xmas-char" style={{ animationDelay: `${delay + i * 55}ms` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

// 히어로 위쪽에 걸린 전구 줄 — 줄은 화면 폭에 맞춰 늘어나고, 전구는 찌그러지지 않게 따로 얹는다.
const HERO_BULBS = Array.from({ length: 16 }, (_, i) => {
  const u = (i + 0.5) / 16;
  const local = u * 4 - Math.floor(u * 4);
  // 줄(2차 곡선)의 처짐: 4u(1-u) 모양
  return { left: Math.round(u * 1000) / 10, top: Math.round((10 + 4 * local * (1 - local) * 57) * 10) / 10 };
});

function HeroGarland() {
  return (
    <div className="absolute top-0 left-0 h-12 w-full sm:h-16" aria-hidden>
      <svg viewBox="0 0 1200 100" preserveAspectRatio="none" className="h-full w-full">
        <path
          d="M0 10Q150 124 300 10T600 10T900 10T1200 10"
          fill="none"
          stroke="rgba(244,241,232,0.25)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {HERO_BULBS.map((b, i) => (
        <span
          key={i}
          className="xmas-bulb xmas-bulb-on absolute h-2 w-2 -translate-x-1/2 rounded-full sm:h-2.5 sm:w-2.5"
          style={{
            left: `${b.left}%`,
            top: `${b.top}%`,
            background: GARLAND_COLORS[i % 4],
            boxShadow: `0 0 14px 4px ${GARLAND_COLORS[i % 4]}80`,
            animationDelay: `${(i * 211) % 2000}ms`,
          }}
        />
      ))}
    </div>
  );
}

function Sticker({ open }: { open: boolean }) {
  const text = open ? "CARDS ARE OPEN · MERRY CHRISTMAS · " : "CARDS OPEN · 25 DEC 00:00 · ";
  return (
    <div className="relative h-24 w-24 sm:h-32 sm:w-32" aria-hidden>
      <svg viewBox="0 0 120 120" className="xmas-spin h-full w-full">
        <defs>
          <path id="xmas-sticker-path" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
        </defs>
        <circle cx={60} cy={60} r={59} fill="#e8442e" />
        <text fill="#0a0b0d" fontSize={10.5} fontWeight={800} letterSpacing={2.2}>
          <textPath href="#xmas-sticker-path">{text}</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">
        <OrnamentIcon kind="star" size={34} />
      </span>
    </div>
  );
}

function Countdown({ revealAt, now }: { revealAt: number; now: number }) {
  const t = splitCountdown(revealAt - now);
  const cells: [string, string][] = [
    [pad2(t.d), "DAYS"],
    [pad2(t.h), "HRS"],
    [pad2(t.m), "MIN"],
    [pad2(t.s), "SEC"],
  ];
  return (
    <div className="flex items-end gap-3 sm:gap-5" role="timer" aria-label="카드 오픈까지 남은 시간">
      {cells.map(([value, label], i) => (
        <div key={label} className="flex items-end gap-3 sm:gap-5">
          <div className="flex flex-col items-center">
            <span className="xmas-display text-5xl tabular-nums sm:text-7xl">{value}</span>
            <span className="xmas-label mt-1 text-(--x-faint)">{label}</span>
          </div>
          {i < 3 && <span className="xmas-display pb-6 text-3xl text-(--x-red) sm:text-5xl">:</span>}
        </div>
      ))}
    </div>
  );
}

// 스크롤에 맞춰 불이 켜지고 오너먼트가 걸리는 장면 — 내 트리가 이렇게 채워진다는 걸 보여주는 견본.
const DEMO_LOOK = { style: "pine", topper: "star", lights: "warm" } as const;
const DEMO_KINDS: OrnamentKind[] = ["ball-red", "star", "shoe", "ball-gold", "candy", "medal", "heart", "ball-teal", "bell", "sock", "gift", "flake"];
const DEMO_ORNAMENTS = Array.from({ length: 30 }, (_, i) => ({ id: `demo-${i}`, kind: DEMO_KINDS[(i * 5) % DEMO_KINDS.length] }));

function DemoScene({ stats, cta }: { stats: { trees: number; cards: number }; cta: React.ReactNode }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  const update = useCallback(() => {
    const el = sceneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const span = rect.height - window.innerHeight;
    const raw = span > 0 ? -rect.top / span : 1;
    const q = Math.round(clamp01(raw) * 50) / 50;
    setP((prev) => (prev === q ? prev : q));
  }, []);
  useScrollFrame(update);

  const lit = clamp01(p / 0.4);
  const shown = clamp01((p - 0.28) / 0.5);
  const step = p < 0.3 ? 0 : p < 0.72 ? 1 : 2;
  const steps = ["트리를 만들고", "링크를 공유하면", "카드가 달려요"];

  return (
    <section ref={sceneRef} id="how" className="relative h-[240svh]">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden">
        {/* 뒤에서 가로로 흐르는 큰 글자 */}
        <div
          aria-hidden
          className="xmas-display xmas-outline pointer-events-none absolute top-1/2 left-1/2 text-[42vw] whitespace-nowrap opacity-60 will-change-transform sm:text-[30vw]"
          style={{ transform: `translate(${-50 + (0.5 - p) * 36}%, -50%)` }}
        >
          MY TREE
        </div>

        <div className="relative z-10 flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-2 px-5 sm:flex-row sm:gap-10">
          <div className="flex w-full shrink-0 flex-col gap-2 pt-14 sm:w-64 sm:gap-3 sm:pt-0">
            <span className="xmas-label text-(--x-red)">My tree</span>
            <ol className="flex flex-col gap-0.5 sm:gap-1">
              {steps.map((s, i) => (
                <li
                  key={s}
                  className="text-[15px] font-bold whitespace-nowrap transition-all duration-500 sm:text-2xl"
                  style={{ opacity: step === i ? 1 : 0.28, transform: step === i ? "translateX(0)" : "translateX(-4px)" }}
                >
                  <span className="xmas-serif mr-1.5 text-(--x-gold)">0{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="hidden text-sm leading-relaxed text-(--x-muted) sm:block">
              내 트리 링크를 스토리나 단톡방에 올리면, 받은 사람이 오너먼트를 골라 카드를 달아줍니다.
            </p>
            <p className="xmas-label text-(--x-faint)">
              {stats.trees} trees · {stats.cards} cards
            </p>
          </div>

          <div
            className="relative aspect-[400/540] h-[52svh] max-h-[640px] will-change-transform sm:h-[78svh]"
            style={{ transform: `scale(${0.82 + 0.18 * clamp01(p / 0.6)})` }}
          >
            <TreeArt look={DEMO_LOOK} lit={lit} shown={shown} ornaments={DEMO_ORNAMENTS} className="xmas-sway h-full w-full overflow-visible" title="견본 트리" />
          </div>

          <div className="flex min-h-24 w-full shrink-0 flex-col items-center justify-center pb-6 sm:w-64 sm:items-start sm:pb-0">{cta}</div>
        </div>

        <div className="absolute bottom-0 left-0 h-0.5 bg-(--x-red)" style={{ width: `${p * 100}%` }} aria-hidden />
      </div>
    </section>
  );
}

export function XmasLanding({ stats, phase, revealAt, serverNow, myTree }: Props) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [modal, setModal] = useState<null | "create" | "login">(null);
  const now = useNow(serverNow);
  const isOpen = phase === "open";
  const closed = phase === "closed";

  useRevealOnScroll(rootRef);

  // 히어로 패럴랙스 — 리렌더 없이 CSS 변수만 바꾼다.
  const parallax = useCallback(() => {
    const el = heroRef.current;
    if (!el) return;
    const hp = clamp01(window.scrollY / Math.max(1, el.offsetHeight));
    el.style.setProperty("--hp", hp.toFixed(3));
  }, []);
  useScrollFrame(parallax);

  // 카운트다운이 0이 되면 서버에서 다시 받아 '열림' 화면으로 바꾼다.
  const expired = phase === "before" && now >= revealAt;
  useEffect(() => {
    if (!expired) return;
    const id = window.setTimeout(() => router.refresh(), 1500);
    return () => window.clearTimeout(id);
  }, [expired, router]);

  const marquee = "MERRY TRI.BE-MAS ✦ ONE TRIBE. ENDLESS TRIES. ✦ 12.25 CARDS OPEN ✦ HANG A CARD ✦ ";

  return (
    <div ref={rootRef}>
      <Snow />

      {/* 상단 바 */}
      <header className="absolute top-0 left-0 z-20 flex w-full items-center justify-between px-5 pt-14 sm:px-10 sm:pt-20">
        <Link href="/running" aria-label="러닝 이벤트로 돌아가기">
          <Image src="/logo/tribe-logo-white.png" alt="Tri.be" width={473} height={100} className="h-5 w-auto sm:h-6" />
        </Link>
        {!closed &&
          (myTree ? (
            <Link href={`/running/christmas/${myTree.id}`} className="xmas-label border border-(--x-line) px-3 py-2 hover:border-(--x-ink)">
              내 트리 →
            </Link>
          ) : (
            <button type="button" onClick={() => setModal("login")} className="xmas-label cursor-pointer border border-(--x-line) px-3 py-2 hover:border-(--x-ink)">
              내 트리 열기
            </button>
          ))}
      </header>

      {/* 히어로 */}
      <section
        ref={heroRef}
        className="relative flex min-h-svh flex-col justify-end overflow-hidden px-5 pt-36 pb-10 sm:px-10 sm:pb-14"
        style={{
          background:
            "radial-gradient(60% 50% at 80% 10%, rgba(47,125,98,0.35), transparent 70%), radial-gradient(50% 40% at 0% 100%, rgba(232,68,46,0.22), transparent 70%)",
        }}
      >
        <HeroGarland />

        <div
          className="will-change-transform"
          style={{
            transform: "translateY(calc(var(--hp, 0) * -90px)) scale(calc(1 - var(--hp, 0) * 0.1))",
            opacity: "calc(1 - var(--hp, 0) * 1.3)",
            transformOrigin: "0% 100%",
          }}
        >
          <p className="xmas-label xmas-rise mb-4 flex items-center gap-2 text-(--x-muted)" style={{ animationDelay: "100ms" }}>
            <span className="xmas-dot inline-block h-1.5 w-1.5 rounded-full bg-(--x-red)" />
            Tri.be Run Club — Christmas 2026
          </p>

          <div className="relative">
            <h1 className="xmas-display text-[23vw] sm:text-[17vw]">
              <span className="block">
                <Chars text="MERRY" delay={150} />
              </span>
              <span className="block">
                <Chars text="TRI.BE" delay={450} />
                <span className="xmas-serif xmas-char text-(--x-red)" style={{ animationDelay: "850ms", fontSize: "0.92em" }}>
                  -mas
                </span>
              </span>
            </h1>
            <div className="xmas-rise absolute -top-6 right-0 rotate-12 sm:top-2 sm:right-[6%]" style={{ animationDelay: "1100ms" }}>
              <Sticker open={isOpen} />
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-8 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
            <div className="xmas-rise flex flex-col gap-3" style={{ animationDelay: "1000ms" }}>
              {closed ? (
                <p className="xmas-display text-4xl sm:text-6xl">See you next winter</p>
              ) : isOpen ? (
                <>
                  <span className="xmas-label text-(--x-gold)">Cards are open</span>
                  <p className="xmas-display text-4xl sm:text-6xl">카드가 열렸어요</p>
                </>
              ) : (
                <>
                  <span className="xmas-label text-(--x-gold)">카드 오픈까지</span>
                  <Countdown revealAt={revealAt} now={now} />
                </>
              )}
            </div>

            <div className="xmas-rise flex max-w-md flex-col gap-4" style={{ animationDelay: "1200ms" }}>
              <p className="text-sm leading-relaxed text-(--x-muted) sm:text-[16px]">
                {closed
                  ? "2026 TRI.BE-MAS는 끝났어요. 트리와 카드는 모두 지워졌습니다. 내년 겨울에 다시 만나요."
                  : isOpen
                    ? "트리에 달린 카드를 열어보세요. 트리와 카드는 12월 31일까지 볼 수 있어요."
                    : "내 트리를 만들고 링크를 공유해 카드를 받아보세요. 카드 내용은 12월 25일 0시에 열립니다."}
              </p>
              {!closed && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  {myTree ? (
                    <Link href={`/running/christmas/${myTree.id}`} className={BTN_PRIMARY}>
                      내 트리 가기
                    </Link>
                  ) : (
                    <button type="button" onClick={() => setModal("create")} className={BTN_PRIMARY}>
                      내 트리 만들기
                    </button>
                  )}
                  <a href="#find" className={BTN_GHOST}>
                    트리 찾기 ↓
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {closed ? null : (
        <>
          {/* 흐르는 띠 */}
          <div className="relative z-10 -rotate-1 overflow-hidden bg-(--x-red) py-2.5 text-(--x-bg)" aria-hidden>
            <div className="xmas-marquee xmas-display text-xl sm:text-2xl">
              <span className="pr-4 whitespace-pre">{marquee.repeat(3)}</span>
              <span className="pr-4 whitespace-pre">{marquee.repeat(3)}</span>
            </div>
          </div>

          <FindTree myTreeId={myTree?.id ?? null} />

          <DemoScene
            stats={stats}
            cta={
              myTree ? (
                <Link href={`/running/christmas/${myTree.id}`} className={BTN_PRIMARY}>
                  내 트리 가기
                </Link>
              ) : (
                <button type="button" onClick={() => setModal("create")} className={BTN_PRIMARY}>
                  내 트리 만들기
                </button>
              )
            }
          />

          {/* 순서 안내 */}
          <section className="relative z-10 border-t border-(--x-line) px-5 py-20 sm:px-10 sm:py-28">
            <h2 className="xmas-display xmas-reveal mb-12 text-6xl sm:text-8xl">
              How it <span className="xmas-serif text-(--x-gold)">works</span>
            </h2>
            <div className="grid gap-px bg-(--x-line) sm:grid-cols-3">
              {[
                ["01", "트리 만들기", "이름과 비밀번호 숫자 4자리로 내 트리를 만들어요. 트리 색, 전구, 꼭대기 장식을 고를 수 있어요."],
                ["02", "링크 공유", "내 트리 링크를 인스타 스토리나 단톡방에 올려요. 링크를 받은 사람이 오너먼트를 골라 카드를 한 장씩 달아줍니다. 내용은 25일까지 아무도 볼 수 없어요."],
                ["03", "12.25 오픈", "크리스마스 0시에 카드가 열려요. 받은 카드와 트리를 예쁜 이미지로 저장해 공유할 수 있어요. 12월 31일까지 보관되고, 그 뒤에는 모두 지워집니다."],
              ].map(([num, title, body], i) => (
                <div key={num} className="xmas-reveal flex flex-col gap-4 bg-(--x-bg) p-6 sm:p-8" style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
                  <span className="xmas-display xmas-outline text-7xl">{num}</span>
                  <h3 className="text-xl font-extrabold">{title}</h3>
                  <p className="text-sm leading-relaxed text-(--x-muted)">{body}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <footer className="relative z-10 flex flex-col gap-2 border-t border-(--x-line) px-5 py-10 text-xs text-(--x-faint) sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <span>트리와 카드는 2026년 12월 31일까지 보관되고, 이후 모두 삭제됩니다.</span>
        <Link href="/running" className="xmas-label hover:text-(--x-ink)">
          ← Tri.be Running
        </Link>
      </footer>

      {modal === "create" && <CreateTreeModal onClose={() => setModal(null)} onSwitchToLogin={() => setModal("login")} />}
      {modal === "login" && <LoginModal onClose={() => setModal(null)} />}
    </div>
  );
}
