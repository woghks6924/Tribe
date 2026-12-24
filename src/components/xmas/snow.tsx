"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; vy: number; drift: number; phase: number; alpha: number; depth: number };

// 화면 전체에 내리는 눈. 세 겹의 깊이(멀리=작고 느리게)로 원근감을 주고,
// 마우스/손가락 위치에 따라 바람이 살짝 분다.
export function Snow({ density = 1 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let wind = 0;
    let windTarget = 0;
    let flakes: Flake[] = [];

    const make = (anywhere: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: 0.6 + depth * depth * 3.2,
        vy: 18 + depth * 60,
        drift: 6 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + depth * 0.65,
        depth,
      };
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(200, (w * h) / 8500) * density * (reduce ? 0.4 : 1));
      flakes = Array.from({ length: n }, () => make(true));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      wind += (windTarget - wind) * Math.min(1, dt * 1.5);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * (0.6 + f.depth);
        f.y += f.vy * dt;
        f.x += (Math.sin(f.phase) * f.drift + wind * (20 + f.depth * 70)) * dt;
        if (f.y > h + 10) flakes[i] = make(false);
        else if (f.x > w + 10) f.x = -10;
        else if (f.x < -10) f.x = w + 10;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      windTarget = (e.clientX / Math.max(1, w) - 0.5) * 2;
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    draw();
    if (!reduce) raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-30 h-full w-full" aria-hidden />;
}
