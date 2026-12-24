import { ImageResponse } from "next/og";

// 카카오톡 등에 링크를 붙였을 때 보이는 미리보기 이미지 (개인 트리 페이지에도 같이 쓰인다).
export const alt = "TRI.BE-MAS 2026 — 크루 크리스마스 트리";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BULBS = ["#ffd58a", "#e8442e", "#3fa796", "#ffd58a", "#e8442e", "#3fa796", "#ffd58a", "#e8442e", "#3fa796", "#ffd58a"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background: "radial-gradient(circle at 85% 0%, #1d4a3b 0%, #0a0b0d 55%)",
          color: "#f4f1e8",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {BULBS.map((color, i) => (
            <div
              key={i}
              style={{
                width: 22,
                height: 22,
                borderRadius: 22,
                background: color,
                marginTop: i % 2 === 0 ? 0 : 26,
                boxShadow: `0 0 28px 10px ${color}66`,
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, letterSpacing: 8, color: "#f0b84a", marginBottom: 12 }}>TRI.BE RUN CLUB · CHRISTMAS 2026</div>
          <div style={{ fontSize: 176, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6 }}>MERRY</div>
          <div style={{ display: "flex", fontSize: 176, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6 }}>
            TRI.BE<span style={{ color: "#e8442e" }}>-MAS</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
