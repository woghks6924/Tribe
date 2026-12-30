// 인스타 스토리용 9:16 이미지(1080x1920)를 브라우저에서 그린다.
// 스토리 화면의 위·아래 약 250px은 인스타 UI에 가려지므로 주요 내용은 그 안쪽에 둔다.

import { STAT_LABEL, STAT_ORDER, type SportType } from "@/lib/sport-type/data";

const W = 1080;
const H = 1920;
const INK = "#151515";
const PAPER = "#fff7e8";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function fitText(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, max: number, start: number) {
  let size = start;
  ctx.font = font(size);
  while (ctx.measureText(text).width > max && size > 40) {
    size -= 4;
    ctx.font = font(size);
  }
}

export async function renderSportTypeStory(root: HTMLElement, type: SportType): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unsupported");

  const css = getComputedStyle(root);
  const display = css.getPropertyValue("--font-sport-display").trim() || "sans-serif";
  const body = css.getPropertyValue("--font-pretendard").trim() || "sans-serif";
  await Promise.all([
    document.fonts.load(`400 90px ${display}`, `${type.title}${type.animal}나의 운동 유형은`),
    document.fonts.load(`800 40px ${body}`, `${type.oneLine}TRI.BE RUN CLUB @tri.be_seoul 근력지구력꾸준함사교성장비빨`),
  ]).catch(() => undefined);

  ctx.fillStyle = type.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = type.ink;
  ctx.font = `400 46px ${display}`;
  ctx.fillText("나의 운동 유형은", W / 2, 320);

  // 카드 — 굵은 외곽선과 딱 떨어지는 그림자
  const cx = 120;
  const cy = 372;
  const cw = W - 240;
  const ch = 1210;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(cx + 16, cy + 16, cw, ch, 56);
  ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 56);
  ctx.fill();

  const art = await loadImage(`/sport-type/${type.slug}.webp`);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, cw, [56, 56, 0, 0]);
  ctx.clip();
  ctx.fillStyle = type.bg;
  ctx.fillRect(cx, cy, cw, cw);
  if (art) ctx.drawImage(art, cx, cy, cw, cw);
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx, cy + cw);
  ctx.lineTo(cx + cw, cy + cw);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 56);
  ctx.stroke();

  let y = cy + cw + 74;
  ctx.fillStyle = INK;
  ctx.font = `800 34px ${body}`;
  ctx.fillText(type.animal, W / 2, y);
  y += 92;
  fitText(ctx, type.title, (size) => `400 ${size}px ${display}`, cw - 80, 84);
  ctx.fillText(type.title, W / 2, y);
  y += 62;
  ctx.font = `700 36px ${body}`;
  ctx.fillText(`“${type.oneLine}”`, W / 2, y);

  // 능력치 — 위에서 둘만
  const top = [...STAT_ORDER].sort((a, b) => type.stats[b] - type.stats[a]).slice(0, 2);
  y += 66;
  ctx.font = `800 30px ${body}`;
  ctx.fillText(top.map((k) => `${STAT_LABEL[k]} ${type.stats[k]}`).join("   ·   "), W / 2, y);

  ctx.fillStyle = type.ink;
  ctx.font = `800 40px ${body}`;
  ctx.fillText("TRI.BE RUN CLUB", W / 2, H - 290);
  ctx.font = `700 34px ${body}`;
  ctx.fillText("@tri.be_seoul", W / 2, H - 240);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png");
  });
}
