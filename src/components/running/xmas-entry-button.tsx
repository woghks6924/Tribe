"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Phase = "idle" | "hidden" | "shown" | "exit";

// 진입 연출에 쓰는 눈송이 위치 — 렌더마다 바뀌지 않게 고정값으로 둔다.
const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 3 + ((i * 7) % 6),
  delay: (i * 53) % 700,
  duration: 900 + ((i * 91) % 700),
}));

// /running 상단의 크리스마스 탭. 누르면 눈이 쏟아지는 전환 화면을 거쳐 /running/christmas로 간다.
export function XmasEntryButton() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");

  function handleClick() {
    router.prefetch("/running/christmas");
    setPhase("hidden");
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("shown")));
    setTimeout(() => setPhase("exit"), 1000);
    setTimeout(() => router.push("/running/christmas"), 1250);
  }

  const visible = phase === "shown";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="group relative flex w-fit cursor-pointer items-center gap-1.5 overflow-hidden border border-[#e8442e] bg-[#e8442e] px-3 py-1.5 text-xs font-bold tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#0a0b0d]"
      >
        <svg width="11" height="11" viewBox="-12 -12 24 24" aria-hidden className="transition-transform duration-500 group-hover:rotate-[72deg]">
          <path d="M0-11 2.9-3.6 10.5-3.4 4.6 1.6 6.5 9 0 4.8-6.5 9-4.6 1.6-10.5-3.4-2.9-3.6Z" fill="#f0b84a" />
        </svg>
        Christmas
        <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 [animation:xmas-entry-shine_2.8s_ease-in-out_infinite]" />
      </button>

      <style>{`
        @keyframes xmas-entry-shine { 0%, 60% { transform: translateX(0) skewX(-12deg); } 100% { transform: translateX(600%) skewX(-12deg); } }
        @keyframes xmas-entry-fall { from { transform: translateY(-10vh); opacity: 0; } 15% { opacity: 1; } to { transform: translateY(110vh); opacity: 0.6; } }
      `}</style>

      {phase !== "idle" && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 overflow-hidden bg-[#0a0b0d] text-[#f4f1e8] transition-opacity duration-300 ${
            phase === "exit" ? "opacity-0" : "opacity-100"
          }`}
        >
          {FLAKES.map((f, i) => (
            <span
              key={i}
              aria-hidden
              className="absolute top-0 rounded-full bg-white"
              style={{
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                animation: `xmas-entry-fall ${f.duration}ms linear ${f.delay}ms both`,
              }}
            />
          ))}
          <span
            className={`font-display text-6xl leading-[0.85] font-extrabold tracking-[-0.02em] uppercase transition-all duration-500 sm:text-8xl ${
              visible ? "translate-y-0 opacity-100 blur-0" : "translate-y-4 opacity-0 blur-md"
            }`}
            style={{ fontVariationSettings: '"wdth" 75' }}
          >
            Merry
            <br />
            Tri.be<span className="text-[#e8442e]">-mas</span>
          </span>
          <span
            className={`text-xs font-bold tracking-[0.18em] text-[#f0b84a] uppercase transition-opacity delay-200 duration-500 ${
              visible ? "opacity-100" : "opacity-0"
            }`}
          >
            Crew Christmas Tree
          </span>
        </div>
      )}
    </>
  );
}
