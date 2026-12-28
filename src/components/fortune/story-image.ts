// 인스타 스토리용 9:16 이미지(1080x1920)를 브라우저에서 그린다.
// 스토리 화면의 위·아래 약 250px은 인스타 UI에 가려지므로 주요 내용은 그 안쪽에 둔다.
// 생년월일시는 넣지 않는다 — 이름, 일주 동물, 한 줄, 오행만.

import type { ChartView, Element } from "@/lib/fortune/saju";

const W = 1080;
const H = 1920;
const PAPER = "#f4eddc";
const INK = "#1f1b16";
const MUTED = "#6f6556";
const SEAL = "#c63d2b";

export const ELEMENT_FILL: Record<Element, string> = {
  wood: "#3f8f86",
  fire: "#d2503c",
  earth: "#d3a03a",
  metal: "#b9b3a6",
  water: "#33312e",
};
const ELEMENT_ORDER: Element[] = ["wood", "fire", "earth", "metal", "water"];
const ELEMENT_LABEL: Record<Element, string> = { wood: "나무", fire: "불", earth: "흙", metal: "쇠", water: "물" };

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// 폭에 맞춰 줄을 나눈다(띄어쓰기 기준).
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function renderFortuneStory(root: HTMLElement, chart: ChartView, oneLine: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unsupported");

  const css = getComputedStyle(root);
  const serif = css.getPropertyValue("--font-fortune-serif").trim() || "serif";
  const body = css.getPropertyValue("--font-pretendard").trim() || "sans-serif";
  await Promise.all([
    document.fonts.load(`700 80px ${serif}`, `${chart.animal.label}${chart.name}${oneLine}2027신년운세`),
    document.fonts.load(`700 40px ${body}`, "TRI.BE RUN CLUB @tri.be_seoul 나무불흙쇠물"),
  ]).catch(() => undefined);

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  // 한지 결
  ctx.strokeStyle = "rgba(31,27,22,0.03)";
  for (let x = 0; x < W; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 40, H);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // 위 — 제목
  ctx.fillStyle = MUTED;
  ctx.font = `700 34px ${body}`;
  ctx.fillText("2 0 2 7   정 미 년   신 년 운 세", W / 2, 310);

  // 그림(정사각형, 한지 배경이라 그대로 얹는다)
  const art = await loadImage(`/fortune/animals/${chart.animal.key}.jpg`);
  const size = 700;
  const ax = (W - size) / 2;
  const ay = 356;
  if (art) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(ax, ay, size, size, 12);
    ctx.clip();
    ctx.drawImage(art, ax, ay, size, size);
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(31,27,22,0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(ax, ay, size, size, 12);
  ctx.stroke();

  // 도장
  ctx.fillStyle = SEAL;
  ctx.beginPath();
  ctx.roundRect(ax + size - 96, ay + 28, 68, 156, 6);
  ctx.fill();
  ctx.fillStyle = "#fff7ec";
  ctx.font = `700 34px ${serif}`;
  ["丁", "未", "年"].forEach((ch, i) => ctx.fillText(ch, ax + size - 62, ay + 78 + i * 44));

  // 이름표
  let y = ay + size + 104;
  ctx.fillStyle = INK;
  ctx.font = `700 92px ${serif}`;
  ctx.fillText(chart.animal.label, W / 2, y);
  y += 58;
  ctx.fillStyle = MUTED;
  ctx.font = `700 38px ${body}`;
  ctx.fillText(`${chart.name}님의 일주 동물`, W / 2, y);

  // 한 줄
  y += 84;
  ctx.fillStyle = INK;
  ctx.font = `400 46px ${serif}`;
  for (const line of wrap(ctx, `“${oneLine}”`, 880).slice(0, 2)) {
    ctx.fillText(line, W / 2, y);
    y += 64;
  }

  // 오행 막대
  y += 6;
  const total = ELEMENT_ORDER.reduce((sum, e) => sum + chart.elements[e], 0) || 1;
  const barW = 840;
  const bx = (W - barW) / 2;
  let cx = bx;
  ELEMENT_ORDER.forEach((e) => {
    const w = (chart.elements[e] / total) * barW;
    if (w <= 0) return;
    ctx.fillStyle = ELEMENT_FILL[e];
    ctx.fillRect(cx, y, w, 22);
    cx += w;
  });
  y += 60;
  ctx.font = `600 30px ${body}`;
  ctx.fillStyle = MUTED;
  ctx.fillText(ELEMENT_ORDER.map((e) => `${ELEMENT_LABEL[e]} ${chart.elements[e]}`).join("   "), W / 2, y);

  // 아래 — 크루
  ctx.fillStyle = INK;
  ctx.font = `800 40px ${body}`;
  ctx.fillText("TRI.BE RUN CLUB", W / 2, H - 330);
  ctx.fillStyle = SEAL;
  ctx.font = `700 36px ${body}`;
  ctx.fillText("@tri.be_seoul", W / 2, H - 278);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png");
  });
}
