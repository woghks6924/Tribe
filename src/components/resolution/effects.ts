// 새해 다짐 낙서 벽의 브라우저 효과들 — 화면 전환, 진동, 소리, 가루·하트·폭죽. 라이브러리 없이 브라우저 기능만 쓴다.

import { flushSync } from "react-dom";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// View Transitions API가 있으면 낙서가 커지며 창으로 이어지고, 없으면 그냥 바꾼다.
export function withTransition(update: () => void): void {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}

// 안드로이드 등 지원 기기에서만 짧게 진동한다(iOS 사파리는 조용히 무시된다).
export function buzz(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // 진동을 막아둔 브라우저 — 무시
  }
}

let audio: AudioContext | null = null;

// 짧은 효과음 — 파일 없이 Web Audio로 만든다. 무음 모드에서는 들리지 않는다.
export function blip(kind: "stick" | "cheer" | "pick"): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    audio ??= new Ctx();
    const ctx = audio;
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const [from, to, length, type]: [number, number, number, OscillatorType] =
      kind === "stick" ? [190, 70, 0.16, "triangle"] : kind === "cheer" ? [520, 980, 0.18, "sine"] : [640, 760, 0.07, "sine"];
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + length);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === "stick" ? 0.22 : 0.1, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + length + 0.02);
  } catch {
    // 소리를 못 내는 환경 — 무시
  }
}

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  color: string;
  shape: "dot" | "bar" | "heart" | "star";
  gravity: number;
};

const CRAYONS = ["#e4402f", "#ffcf3a", "#2456c9", "#1f8a4c", "#e0468f", "#ff8a1f", "#ffffff"];

function heart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.45, -s, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 0.45, -s, s, -s * 0.3, 0, s * 0.35);
  ctx.fill();
}

function star(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? s : s * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}

// 화면 위 캔버스 하나에 조각들을 뿌린다. (x, y)는 화면 좌표.
export function burst(canvas: HTMLCanvasElement, x: number, y: number, kind: "dust" | "hearts" | "fireworks"): void {
  if (prefersReducedMotion()) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = kind === "dust" ? 46 : kind === "hearts" ? 18 : 90;
  const pieces: Piece[] = Array.from({ length: count }, (_, i) => {
    const angle = kind === "hearts" ? -Math.PI / 2 + (Math.random() - 0.5) * 1.6 : Math.random() * Math.PI * 2;
    const speed = kind === "dust" ? 3 + Math.random() * 9 : kind === "hearts" ? 3 + Math.random() * 5 : 4 + Math.random() * 12;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (kind === "fireworks" ? 3 : 0),
      size: kind === "hearts" ? 9 + Math.random() * 9 : 5 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.5,
      color: kind === "hearts" ? (i % 3 === 0 ? "#ffcf3a" : "#e4402f") : CRAYONS[i % CRAYONS.length],
      shape: kind === "hearts" ? "heart" : i % 4 === 0 ? "star" : i % 2 === 0 ? "dot" : "bar",
      gravity: kind === "hearts" ? -0.02 : 0.3,
    };
  });

  const life = kind === "fireworks" ? 150 : 80;
  let frame = 0;
  const tick = () => {
    frame += 1;
    ctx.clearRect(0, 0, w, h);
    for (const p of pieces) {
      p.vy += p.gravity;
      p.vx *= 0.97;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - frame / life);
      ctx.fillStyle = p.color;
      if (p.shape === "heart") heart(ctx, p.size);
      else if (p.shape === "star") star(ctx, p.size * 0.8);
      else if (p.shape === "dot") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(-p.size, -p.size / 4, p.size * 2, p.size / 2);
      ctx.restore();
    }
    if (frame < life) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, w, h);
  };
  requestAnimationFrame(tick);
}
