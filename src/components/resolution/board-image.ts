// 벽 전체를 한 장의 이미지로 그린다 — 스토리용(9:16)과 벽 원본 비율(크게 보기) 두 가지.
// 화면의 CSS 모양을 캔버스로 다시 그리는 것이라, 줄바꿈 위치 등은 화면과 조금 다를 수 있다.

import { WALL_H, WALL_W, colorOf, type NoteView } from "@/lib/resolution/constants";

const INK = "#2a2420";
const RED = "#e4402f";
const YELLOW = "#ffcf3a";
const UI = `"RsKkokkoma", sans-serif`;

const FONT: Record<string, { family: string; scale: number }> = {
  kkokkoma: { family: "RsKkokkoma", scale: 1 },
  minguk: { family: "RsMinguk", scale: 0.96 },
  thistle: { family: "RsThistle", scale: 1.3 },
  night: { family: "RsNight", scale: 1 },
  silla: { family: "RsSilla", scale: 0.9 },
};
const fontOf = (key: string) => FONT[key] ?? FONT.kkokkoma;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// 폭에 맞춰 줄을 나눈다(띄어쓰기 기준, 너무 긴 낱말은 글자 단위).
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const ch of word) {
      if (ctx.measureText(line + ch).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

type Assets = { sheep: Record<string, HTMLImageElement | null>; hero: HTMLImageElement | null };

async function loadAssets(notes: NoteView[]): Promise<Assets> {
  const categories = [...new Set(notes.filter((n) => n.kind === "sticker").map((n) => n.category))];
  const used = [...new Set(notes.map((n) => n.font))];
  const [hero, ...images] = await Promise.all([
    loadImage("/resolution/sheep-hero.webp"),
    ...categories.map((c) => loadImage(`/resolution/sheep-${c}.webp`)),
    // 벽에 쓰인 손글씨체를 모두 불러온 뒤에 그린다.
    ...used.map((key) =>
      document.fonts
        .load(`30px "${fontOf(key).family}"`, notes.filter((n) => n.font === key).map((n) => n.text).join(""))
        .then(() => null)
        .catch(() => null),
    ),
    document.fonts.load(`40px ${UI}`, "2027 새해 다짐 벽 정미년 붉은 양의 해 TRI.BE RUN CLUB @tri.be_seoul 우리 크루의 다짐 개").then(
      () => null,
      () => null,
    ),
  ]);
  const sheep: Record<string, HTMLImageElement | null> = {};
  categories.forEach((c, i) => {
    sheep[c] = (images[i] as HTMLImageElement | null) ?? null;
  });
  return { sheep, hero: hero as HTMLImageElement | null };
}

function wallBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#f6ecd6");
  g.addColorStop(1, "#efe2c6");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(90,70,40,0.045)";
  ctx.lineWidth = 2;
  for (let y = 0; y < h; y += 11) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + w * 0.035);
    ctx.stroke();
  }
}

function drawByline(ctx: CanvasRenderingContext2D, name: string, y: number) {
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.font = `15px ${UI}`;
  ctx.fillText(name, 0, y);
  ctx.restore();
}

function drawCheers(ctx: CanvasRenderingContext2D, cheers: number, x: number, y: number) {
  if (cheers <= 0) return;
  const label = `♥ ${cheers}`;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((8 * Math.PI) / 180);
  ctx.font = `13px ${UI}`;
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -10, w, 20, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = RED;
  ctx.fillText(label, 0, 5);
  ctx.restore();
}

// 낙서 한 장을 벽 좌표(note.x, note.y)에 그린다.
function drawNote(ctx: CanvasRenderingContext2D, note: NoteView, assets: Assets) {
  const color = colorOf(note.color);
  const font = fontOf(note.font);
  ctx.save();
  ctx.translate(note.x, note.y);
  ctx.rotate((note.rotation * Math.PI) / 180);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  if (note.kind === "scribble") {
    const size = 27 * font.scale;
    ctx.font = `${size}px "${font.family}", ${UI}`;
    const lines = wrap(ctx, note.text, 250);
    const lineH = size * 1.16;
    const width = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const height = lines.length * lineH + 15 + 24;
    let y = -height / 2;
    ctx.fillStyle = color.pen;
    for (const line of lines) {
      y += lineH;
      ctx.fillText(line, 0, y - size * 0.2);
    }
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.rotate((-1.5 * Math.PI) / 180);
    ctx.beginPath();
    ctx.roundRect(-width * 0.44, y + 4, width * 0.88, 7, 3.5);
    ctx.fill();
    ctx.restore();
    drawByline(ctx, note.name, y + 32);
    drawCheers(ctx, note.cheers, width / 2 + 4, -height / 2 - 4);
  } else if (note.kind === "postit") {
    const size = 27 * font.scale;
    ctx.font = `${size}px "${font.family}", ${UI}`;
    const lines = wrap(ctx, note.text, 148);
    const lineH = size * 1.16;
    const height = Math.max(150, 26 + lines.length * lineH + 24 + 14);
    const w = 176;
    ctx.fillStyle = "rgba(60,40,10,0.2)";
    ctx.fillRect(-w / 2 + 4, -height / 2 + 8, w, height);
    ctx.fillStyle = color.paper;
    ctx.fillRect(-w / 2, -height / 2, w, height);
    ctx.save();
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.fillStyle = "rgba(255,255,255,0.66)";
    ctx.fillRect(-37, -height / 2 - 12, 74, 26);
    ctx.restore();
    ctx.fillStyle = INK;
    const block = lines.length * lineH + 24;
    let y = -height / 2 + 26 + Math.max(0, (height - 40 - block) / 2);
    for (const line of lines) {
      y += lineH;
      ctx.fillText(line, 0, y - size * 0.2);
    }
    drawByline(ctx, note.name, y + 20);
    drawCheers(ctx, note.cheers, w / 2 - 4, -height / 2 - 2);
  } else {
    const size = 22 * font.scale;
    ctx.font = `${size}px "${font.family}", ${UI}`;
    const lines = wrap(ctx, note.text, 140);
    const lineH = size * 1.16;
    const labelH = 8 + lines.length * lineH + 22 + 9;
    const art = 132;
    const total = art - 10 + labelH;
    const top = -total / 2;
    const sheep = assets.sheep[note.category];
    if (sheep) ctx.drawImage(sheep, -art / 2, top, art, art);
    const ly = top + art - 10;
    ctx.fillStyle = color.paper;
    ctx.beginPath();
    ctx.roundRect(-85 + 3, ly + 4, 170, labelH, 16);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-85, ly, 170, labelH, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    let y = ly + 8;
    for (const line of lines) {
      y += lineH;
      ctx.fillText(line, 0, y - size * 0.2);
    }
    drawByline(ctx, note.name, y + 18);
    drawCheers(ctx, note.cheers, 80, top + 6);
  }
  ctx.restore();
}

function drawSign(ctx: CanvasRenderingContext2D, assets: Assets) {
  const cx = WALL_W / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.save();
  ctx.translate(cx, 80);
  ctx.rotate((-3 * Math.PI) / 180);
  ctx.font = `20px ${UI}`;
  const label = "2027 정미년 · 붉은 양의 해";
  const w = ctx.measureText(label).width + 28;
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -16, w, 30, 15);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.fillText(label, 0, 6);
  ctx.restore();
  ctx.font = `bold 66px ${UI}`;
  ctx.fillStyle = YELLOW;
  ctx.fillText("새해 다짐 벽", cx + 3, 161);
  ctx.fillStyle = RED;
  ctx.fillText("새해 다짐 벽", cx, 158);
  ctx.font = `24px ${UI}`;
  ctx.fillStyle = INK;
  ctx.fillText("TRI.BE RUN CLUB · @tri.be_seoul", cx, 196);
  if (assets.hero) ctx.drawImage(assets.hero, cx - 75, 208, 150, 150);
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png");
  });
}

// 벽 전체(원본 비율) — 크게 보거나 인쇄할 때.
export async function renderWallFull(notes: NoteView[]): Promise<Blob> {
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = WALL_W * scale;
  canvas.height = WALL_H * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unsupported");
  const assets = await loadAssets(notes);
  ctx.scale(scale, scale);
  wallBackground(ctx, WALL_W, WALL_H);
  drawSign(ctx, assets);
  for (const note of notes) drawNote(ctx, note, assets);
  ctx.fillStyle = "#8a5f3c";
  ctx.fillRect(0, WALL_H - 64, WALL_W, 64);
  ctx.fillStyle = "#5a3d28";
  ctx.fillRect(0, WALL_H - 64, WALL_W, 5);
  return toBlob(canvas);
}

// 스토리용(1080x1920) — 낙서가 붙은 영역만 잘라 화면 가득 넣는다.
// 스토리 화면의 위·아래 약 250px은 인스타 UI에 가려지므로 주요 내용은 그 안쪽에 둔다.
export async function renderWallStory(notes: NoteView[]): Promise<Blob> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unsupported");
  const assets = await loadAssets(notes);
  wallBackground(ctx, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 230, 270, 460, 58, 29);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `36px ${UI}`;
  ctx.fillText("2027 정미년 · 붉은 양의 해", W / 2, 311);
  ctx.font = `bold 124px ${UI}`;
  ctx.fillStyle = YELLOW;
  ctx.fillText("새해 다짐 벽", W / 2 + 5, 455);
  ctx.fillStyle = RED;
  ctx.fillText("새해 다짐 벽", W / 2, 450);
  ctx.fillStyle = INK;
  ctx.font = `44px ${UI}`;
  ctx.fillText(`우리 크루의 다짐 ${notes.length}개`, W / 2, 520);

  // 낙서가 있는 영역(여백 포함)을 구해 가운데 칸에 맞춰 넣는다.
  const area = { x: 40, y: 560, w: W - 80, h: 1040 };
  const pad = 120;
  const xs = notes.map((n) => n.x);
  const ys = notes.map((n) => n.y);
  let x0 = notes.length ? Math.min(...xs) - pad : WALL_W / 2 - 400;
  let x1 = notes.length ? Math.max(...xs) + pad : WALL_W / 2 + 400;
  let y0 = notes.length ? Math.min(...ys) - pad : 400;
  let y1 = notes.length ? Math.max(...ys) + pad : 1200;
  // 칸의 비율에 맞게 모자란 쪽을 넓힌다(낙서가 찌그러지지 않게).
  const ratio = area.w / area.h;
  if ((x1 - x0) / (y1 - y0) < ratio) {
    const need = (y1 - y0) * ratio - (x1 - x0);
    x0 -= need / 2;
    x1 += need / 2;
  } else {
    const need = (x1 - x0) / ratio - (y1 - y0);
    y0 -= need / 2;
    y1 += need / 2;
  }
  const scale = Math.min(1.6, area.w / (x1 - x0));
  const drawW = (x1 - x0) * scale;
  const drawH = (y1 - y0) * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(area.x + (area.w - drawW) / 2, area.y + (area.h - drawH) / 2, drawW, drawH);
  ctx.clip();
  ctx.translate(area.x + (area.w - drawW) / 2, area.y + (area.h - drawH) / 2);
  ctx.scale(scale, scale);
  ctx.translate(-x0, -y0);
  for (const note of notes) drawNote(ctx, note, assets);
  ctx.restore();

  ctx.fillStyle = INK;
  ctx.font = `48px ${UI}`;
  ctx.fillText("TRI.BE RUN CLUB", W / 2, H - 262);
  ctx.fillStyle = RED;
  ctx.font = `40px ${UI}`;
  ctx.fillText("@tri.be_seoul", W / 2, H - 212);
  return toBlob(canvas);
}
