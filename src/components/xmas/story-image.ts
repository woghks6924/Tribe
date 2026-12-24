// 인스타 스토리용 9:16 이미지(1080x1920)를 브라우저에서 그린다.
// 스토리 화면의 위·아래 약 250px은 인스타 UI에 가려지므로 주요 내용은 그 안쪽에 둔다.

const W = 1080;
const H = 1920;
const INK = "#f4f1e8";
const GOLD = "#f0b84a";
const RED = "#e8442e";

type Fonts = { body: string; serif: string; display: string; hand: string };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

// 화면의 SVG를 이미지로 바꾼다. 페이지의 CSS는 따라오지 않으므로
// 전구·오너먼트는 클래스가 없는 기본(보임) 상태로 그려진다.
function svgToDataUrl(svg: SVGSVGElement, width: number, height: number): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.removeAttribute("class");
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
}

function readFonts(root: HTMLElement): Fonts {
  const css = getComputedStyle(root);
  const get = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    body: get("--font-pretendard", "sans-serif"),
    serif: get("--font-xmas-serif", "serif"),
    display: get("--font-bricolage", "sans-serif"),
    hand: get("--font-xmas-hand", "sans-serif"),
  };
}

async function start(root: HTMLElement, sample: string) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unsupported");
  const fonts = readFonts(root);
  // 페이지에 올라온 웹폰트를 캔버스에서도 쓰도록 먼저 불러둔다.
  await Promise.all([
    document.fonts.load(`800 100px ${fonts.body}`, sample),
    document.fonts.load(`400 60px ${fonts.hand}`, sample),
    document.fonts.load(`italic 100px ${fonts.serif}`, "-mas"),
    document.fonts.load(`800 100px ${fonts.display}`, "MERRY TRI.BE"),
  ]).catch(() => undefined);
  return { canvas, ctx, fonts };
}

function finish(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png");
  });
}

// 배경(밤 + 눈 + 전구 줄)과 위쪽 제목
function drawBackdrop(ctx: CanvasRenderingContext2D, fonts: Fonts, glowY: number) {
  ctx.fillStyle = "#0a0b0d";
  ctx.fillRect(0, 0, W, H);
  const pine = ctx.createRadialGradient(W / 2, glowY, 0, W / 2, glowY, 900);
  pine.addColorStop(0, "rgba(47,125,98,0.42)");
  pine.addColorStop(1, "rgba(47,125,98,0)");
  ctx.fillStyle = pine;
  ctx.fillRect(0, 0, W, H);
  const red = ctx.createRadialGradient(0, H, 0, 0, H, 800);
  red.addColorStop(0, "rgba(232,68,46,0.28)");
  red.addColorStop(1, "rgba(232,68,46,0)");
  ctx.fillStyle = red;
  ctx.fillRect(0, 0, W, H);

  // 눈 — 매번 같은 자리에 찍히도록 고정 난수
  let seed = 1225;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 170; i++) {
    const depth = rand();
    ctx.globalAlpha = 0.2 + depth * 0.6;
    ctx.beginPath();
    ctx.arc(rand() * W, rand() * H, 1.5 + depth * depth * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 전구 줄
  const colors = ["#ffd58a", RED, "#ffd58a", "#3fa796"];
  ctx.strokeStyle = "rgba(244,241,232,0.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let s = 0; s < 3; s++) {
    ctx.moveTo(s * 360, 40);
    ctx.quadraticCurveTo(s * 360 + 180, 190, s * 360 + 360, 40);
  }
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const u = (i + 0.5) / 12;
    const local = u * 3 - Math.floor(u * 3);
    ctx.shadowColor = colors[i % 4];
    ctx.shadowBlur = 40;
    ctx.fillStyle = colors[i % 4];
    ctx.beginPath();
    ctx.arc(u * W, 50 + 4 * local * (1 - local) * 75, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // MERRY TRI.BE-mas
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  const head = "MERRY TRI.BE";
  const tail = "-mas";
  const headFont = (s: number) => `800 ${s}px ${fonts.display}`;
  const tailFont = (s: number) => `italic 400 ${Math.round(s * 0.95)}px ${fonts.serif}`;
  let size = 150;
  for (; size > 60; size -= 4) {
    ctx.font = headFont(size);
    const a = ctx.measureText(head).width;
    ctx.font = tailFont(size);
    if (a + ctx.measureText(tail).width <= W - 144) break;
  }
  ctx.font = headFont(size);
  const headWidth = ctx.measureText(head).width;
  ctx.font = tailFont(size);
  const startX = (W - headWidth - ctx.measureText(tail).width) / 2;
  ctx.fillStyle = GOLD;
  ctx.font = `600 30px ${fonts.display}`;
  const kicker = "TRI.BE RUN CLUB — CHRISTMAS 2026";
  ctx.fillText(kicker, (W - ctx.measureText(kicker).width) / 2, 300);
  ctx.fillStyle = INK;
  ctx.font = headFont(size);
  ctx.fillText(head, startX, 430);
  ctx.fillStyle = RED;
  ctx.font = tailFont(size);
  ctx.fillText(tail, startX + headWidth, 430);
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, make: (size: number) => string, size: number, maxWidth: number) {
  let s = size;
  ctx.font = make(s);
  while (s > 24 && ctx.measureText(text).width > maxWidth) {
    s -= 4;
    ctx.font = make(s);
  }
}

// 폭에 맞춰 줄을 나눈다 — 띄어쓰기에서 먼저 끊고, 한 단어가 너무 길면 글자 단위로 끊는다.
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= maxWidth) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const ch of Array.from(word)) {
        if (ctx.measureText(line + ch).width > maxWidth && line) {
          lines.push(line);
          line = ch;
        } else {
          line += ch;
        }
      }
    }
    lines.push(line);
  }
  return lines;
}

function drawArrow(ctx: CanvasRenderingContext2D, y: number) {
  ctx.fillStyle = "rgba(244,241,232,0.55)";
  ctx.beginPath();
  ctx.moveTo(W / 2 - 16, y);
  ctx.lineTo(W / 2 + 16, y);
  ctx.lineTo(W / 2, y + 24);
  ctx.closePath();
  ctx.fill();
}

export type TreeStoryOptions = {
  svg: SVGSVGElement;
  root: HTMLElement;
  name: string;
  // ask: "카드를 달아주세요"(공개 전) / result: "카드 N장을 받았어요"(공개 후)
  mode: "ask" | "result";
  cardCount: number;
  senders: string[];
};

// 내 트리 이미지 — 화면에 그려진 트리를 그대로 담는다.
export async function renderTreeStory(opts: TreeStoryOptions): Promise<Blob> {
  const title = `${opts.name}의 트리`;
  const { canvas, ctx, fonts } = await start(opts.root, `${title} 카드를 달아주세요 장을 받았어요 ${opts.senders.join(" ")}`);
  drawBackdrop(ctx, fonts, 760);

  const treeH = opts.mode === "result" ? 840 : 900;
  const treeW = Math.round((treeH * 400) / 540);
  const treeImg = await loadImage(svgToDataUrl(opts.svg, treeW, treeH));
  ctx.drawImage(treeImg, (W - treeW) / 2, 470, treeW, treeH);

  ctx.textAlign = "center";
  if (opts.mode === "ask") {
    ctx.fillStyle = INK;
    fitFont(ctx, title, (s) => `800 ${s}px ${fonts.body}`, 100, W - 160);
    ctx.fillText(title, W / 2, 1490);
    ctx.fillStyle = GOLD;
    ctx.font = `600 46px ${fonts.body}`;
    ctx.fillText("트리에 카드를 달아주세요", W / 2, 1570);
    // 이 아래(약 1590~1680)는 링크 스티커를 붙일 자리로 비워 둔다.
    drawArrow(ctx, 1602);
  } else {
    ctx.fillStyle = INK;
    fitFont(ctx, title, (s) => `800 ${s}px ${fonts.body}`, 84, W - 160);
    ctx.fillText(title, W / 2, 1410);
    ctx.fillStyle = GOLD;
    ctx.font = `800 60px ${fonts.body}`;
    ctx.fillText(`카드 ${opts.cardCount}장을 받았어요`, W / 2, 1495);

    // 보낸 사람들 — 손글씨로 두세 줄
    const names = Array.from(new Set(opts.senders));
    ctx.font = `400 50px ${fonts.hand}`;
    ctx.fillStyle = "rgba(244,241,232,0.85)";
    const lines: string[] = [];
    let line = "";
    let used = 0;
    for (const n of names) {
      const next = line ? `${line} · ${n}` : n;
      if (ctx.measureText(next).width > W - 200) {
        lines.push(line);
        line = n;
        if (lines.length === 3) break;
      } else {
        line = next;
      }
      used++;
    }
    if (lines.length < 3 && line) lines.push(line);
    const rest = names.length - used;
    if (rest > 0 && lines.length) lines[lines.length - 1] += ` 외 ${rest}명`;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, 1570 + i * 62));
  }

  return finish(canvas);
}

export type CardStoryOptions = {
  root: HTMLElement;
  treeName: string;
  author: string;
  body: string;
  ornamentSvg: SVGSVGElement | null;
};

// 받은 카드 한 장을 편지지 모양으로 담는다.
export async function renderCardStory(opts: CardStoryOptions): Promise<Blob> {
  const { canvas, ctx, fonts } = await start(opts.root, `${opts.body} ${opts.author} ${opts.treeName}`);
  drawBackdrop(ctx, fonts, 1000);

  const cardX = 110;
  const cardW = W - cardX * 2;
  const padX = 70;
  const textW = cardW - padX * 2;

  // 글이 길수록 글자를 줄여 한 장에 담는다.
  let size = 68;
  let lines: string[] = [];
  let lineH = 0;
  for (; size >= 36; size -= 4) {
    ctx.font = `400 ${size}px ${fonts.hand}`;
    lines = wrapText(ctx, opts.body, textW);
    lineH = Math.round(size * 1.45);
    if (lines.length * lineH <= 760) break;
  }
  const bodyH = Math.max(lines.length * lineH, 260);
  const cardH = 150 + bodyH + 170;
  const cardY = Math.round(500 + (1140 - cardH) / 2);

  // 편지지
  ctx.save();
  ctx.translate(W / 2, cardY + cardH / 2);
  ctx.rotate(-0.012);
  ctx.translate(-W / 2, -(cardY + cardH / 2));
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = INK;
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.shadowColor = "transparent";
  // 줄
  ctx.strokeStyle = "rgba(20,20,20,0.09)";
  ctx.lineWidth = 2;
  for (let i = 0; i < lines.length; i++) {
    const y = cardY + 150 + (i + 1) * lineH - Math.round(size * 0.18);
    ctx.beginPath();
    ctx.moveTo(cardX + padX, y);
    ctx.lineTo(cardX + cardW - padX, y);
    ctx.stroke();
  }
  // To.
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(20,20,20,0.5)";
  ctx.font = `700 30px ${fonts.body}`;
  ctx.fillText(`TO. ${opts.treeName}`, cardX + padX, cardY + 100);
  // 본문
  ctx.fillStyle = "#1a1b1e";
  ctx.font = `400 ${size}px ${fonts.hand}`;
  lines.forEach((l, i) => ctx.fillText(l, cardX + padX, cardY + 150 + (i + 1) * lineH - Math.round(size * 0.32)));
  // From.
  const fromY = cardY + cardH - 70;
  ctx.textAlign = "right";
  ctx.font = `400 58px ${fonts.hand}`;
  const iconSize = 72;
  const fromX = cardX + cardW - padX - (opts.ornamentSvg ? iconSize + 18 : 0);
  ctx.fillText(`From. ${opts.author}`, fromX, fromY);
  if (opts.ornamentSvg) {
    const icon = await loadImage(svgToDataUrl(opts.ornamentSvg, iconSize, iconSize));
    ctx.drawImage(icon, cardX + cardW - padX - iconSize, fromY - iconSize + 14, iconSize, iconSize);
  }
  ctx.restore();

  return finish(canvas);
}
