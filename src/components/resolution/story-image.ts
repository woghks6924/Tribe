// 인스타 스토리용 9:16 이미지(1080x1920)를 브라우저에서 그린다.
// 스토리 화면의 위·아래 약 250px은 인스타 UI에 가려지므로 주요 내용은 그 안쪽에 둔다.

import { categoryLabel, colorOf, type NoteView } from "@/lib/resolution/constants";

const W = 1080;
const H = 1920;
const INK = "#2a2420";
const RED = "#e4402f";

const FONT_FAMILY: Record<string, string> = {
  kkokkoma: "RsKkokkoma",
  minguk: "RsMinguk",
  halmae: "RsHalmae",
  thistle: "RsThistle",
  night: "RsNight",
  silla: "RsSilla",
};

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

export async function renderResolutionStory(_root: HTMLElement, note: NoteView): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unsupported");

  const hand = `"${FONT_FAMILY[note.font] ?? "RsKkokkoma"}", "RsKkokkoma", sans-serif`;
  const ui = `"RsKkokkoma", sans-serif`;
  await Promise.all([
    document.fonts.load(`80px ${hand}`, note.text),
    document.fonts.load(`60px ${ui}`, `2027 새해 다짐 정미년 ${note.name} TRI.BE RUN CLUB @tri.be_seoul`),
  ]).catch(() => undefined);

  // 벽
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, "#f6ecd6");
  wall.addColorStop(1, "#efe2c6");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(90,70,40,0.05)";
  ctx.lineWidth = 2;
  for (let y = 0; y < H; y += 11) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y + 30);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 250, 280, 500, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `40px ${ui}`;
  ctx.fillText("2027 정미년 · 붉은 양의 해", W / 2, 325);

  ctx.fillStyle = "#ffcf3a";
  ctx.font = `150px ${ui}`;
  ctx.fillText("새해 다짐", W / 2 + 6, 506);
  ctx.fillStyle = RED;
  ctx.fillText("새해 다짐", W / 2, 500);

  const color = colorOf(note.color);
  const sheep = await loadImage(`/resolution/sheep-${note.category}.webp`);

  // 종이(포스트잇 모양) — 살짝 기울여 붙인다
  const cw = 760;
  const ch = 760;
  ctx.save();
  ctx.translate(W / 2, 1010);
  ctx.rotate((-3 * Math.PI) / 180);
  ctx.fillStyle = "rgba(60,40,10,0.22)";
  ctx.fillRect(-cw / 2 + 14, -ch / 2 + 22, cw, ch);
  ctx.fillStyle = note.kind === "scribble" ? "#fffaf0" : color.paper;
  ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
  // 테이프
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.save();
  ctx.rotate((-4 * Math.PI) / 180);
  ctx.fillRect(-150, -ch / 2 - 36, 300, 76);
  ctx.restore();

  let size = 92;
  ctx.font = `${size}px ${hand}`;
  let lines = wrap(ctx, note.text, cw - 110);
  while (lines.length > 5 && size > 48) {
    size -= 8;
    ctx.font = `${size}px ${hand}`;
    lines = wrap(ctx, note.text, cw - 110);
  }
  const lineHeight = size * 1.22;
  const sheepSize = sheep ? 250 : 0;
  const blockH = lines.length * lineHeight + sheepSize + 70;
  let y = -blockH / 2;
  if (sheep) {
    ctx.drawImage(sheep, -sheepSize / 2, y, sheepSize, sheepSize);
    y += sheepSize + 10;
  }
  ctx.fillStyle = note.kind === "scribble" ? color.pen : INK;
  for (const line of lines) {
    y += lineHeight;
    ctx.fillText(line, 0, y - size * 0.2);
  }
  ctx.fillStyle = INK;
  ctx.globalAlpha = 0.7;
  ctx.font = `44px ${ui}`;
  ctx.fillText(`${note.name} · ${categoryLabel(note.category)}`, 0, y + 62);
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.fillStyle = INK;
  ctx.font = `50px ${ui}`;
  ctx.fillText("TRI.BE RUN CLUB", W / 2, H - 300);
  ctx.fillStyle = RED;
  ctx.font = `44px ${ui}`;
  ctx.fillText("@tri.be_seoul", W / 2, H - 244);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png");
  });
}
