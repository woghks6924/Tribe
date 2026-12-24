// 인스타 스토리용 9:16 이미지(1080x1920)를 브라우저에서 그린다.
// 화면에 그려진 트리 SVG를 그대로 가져와 쓰므로 트리 모양·오너먼트가 실제와 같다.
// 스토리 화면의 위·아래 약 250px은 인스타 UI에 가려지므로 주요 내용은 그 안쪽에 둔다.

const W = 1080;
const H = 1920;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

function treeToDataUrl(svg: SVGSVGElement, width: number, height: number): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.removeAttribute("class");
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  // 페이지의 CSS는 따라오지 않는다 — 전구·오너먼트는 클래스가 없으면 기본(보임) 상태로 그려진다.
  const xml = new XMLSerializer().serializeToString(clone);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
}

// 폭에 맞을 때까지 글자 크기를 줄인다.
function fitFont(ctx: CanvasRenderingContext2D, text: string, make: (size: number) => string, size: number, maxWidth: number): number {
  let s = size;
  ctx.font = make(s);
  while (s > 24 && ctx.measureText(text).width > maxWidth) {
    s -= 4;
    ctx.font = make(s);
  }
  return s;
}

export async function renderStoryImage(opts: { svg: SVGSVGElement; root: HTMLElement; name: string }): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unsupported");

  // 페이지에 이미 올라온 웹폰트를 캔버스에서도 쓴다.
  const css = getComputedStyle(opts.root);
  const fontKo = css.getPropertyValue("--font-pretendard").trim() || "sans-serif";
  const fontSerif = css.getPropertyValue("--font-xmas-serif").trim() || "serif";
  const fontDisplay = css.getPropertyValue("--font-bricolage").trim() || "sans-serif";
  const title = `${opts.name}의 트리`;
  await Promise.all([
    document.fonts.load(`800 100px ${fontKo}`, `${title} 트리에 카드를 달아주세요`),
    document.fonts.load(`italic 100px ${fontSerif}`, "-mas"),
    document.fonts.load(`800 100px ${fontDisplay}`, "MERRY TRI.BE"),
  ]).catch(() => undefined);

  // 배경
  ctx.fillStyle = "#0a0b0d";
  ctx.fillRect(0, 0, W, H);
  const pine = ctx.createRadialGradient(W * 0.5, 760, 0, W * 0.5, 760, 900);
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
  for (let i = 0; i < 170; i++) {
    const depth = rand();
    ctx.globalAlpha = 0.2 + depth * 0.6;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(rand() * W, rand() * H, 1.5 + depth * depth * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 위쪽 전구 줄
  const colors = ["#ffd58a", "#e8442e", "#ffd58a", "#3fa796"];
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
    const x = u * W;
    const y = 40 + 4 * local * (1 - local) * 75 + 10;
    ctx.shadowColor = colors[i % 4];
    ctx.shadowBlur = 40;
    ctx.fillStyle = colors[i % 4];
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // 제목: MERRY TRI.BE-mas
  ctx.textBaseline = "alphabetic";
  const head = "MERRY TRI.BE";
  const tail = "-mas";
  const headFont = (s: number) => `800 ${s}px ${fontDisplay}`;
  const tailFont = (s: number) => `italic 400 ${Math.round(s * 0.95)}px ${fontSerif}`;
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
  const total = headWidth + ctx.measureText(tail).width;
  const startX = (W - total) / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = "#f0b84a";
  ctx.font = `600 30px ${fontDisplay}`;
  const kicker = "TRI.BE RUN CLUB — CHRISTMAS 2026";
  ctx.fillText(kicker, (W - ctx.measureText(kicker).width) / 2, 300);
  ctx.fillStyle = "#f4f1e8";
  ctx.font = headFont(size);
  ctx.fillText(head, startX, 430);
  ctx.fillStyle = "#e8442e";
  ctx.font = tailFont(size);
  ctx.fillText(tail, startX + headWidth, 430);

  // 트리
  const treeH = 900;
  const treeW = Math.round((treeH * 400) / 540);
  const treeImg = await loadImage(treeToDataUrl(opts.svg, treeW, treeH));
  ctx.drawImage(treeImg, (W - treeW) / 2, 470, treeW, treeH);

  // 이름과 안내
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4f1e8";
  fitFont(ctx, title, (s) => `800 ${s}px ${fontKo}`, 100, W - 160);
  ctx.fillText(title, W / 2, 1490);
  ctx.fillStyle = "#f0b84a";
  ctx.font = `600 46px ${fontKo}`;
  ctx.fillText("트리에 카드를 달아주세요", W / 2, 1570);
  // 이 아래(약 1590~1680)는 링크 스티커를 붙일 자리로 비워 둔다.
  ctx.fillStyle = "rgba(244,241,232,0.55)";
  ctx.beginPath();
  ctx.moveTo(W / 2 - 16, 1602);
  ctx.lineTo(W / 2 + 16, 1602);
  ctx.lineTo(W / 2, 1626);
  ctx.closePath();
  ctx.fill();

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png");
  });
}
