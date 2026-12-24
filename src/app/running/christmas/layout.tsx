import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";
import "./xmas.css";

// /running/christmas 전용 서체 — 포인트용 이탤릭 세리프, 카드 손글씨(카페24 고운밤), 한글 제목·버튼(카페24 동동).
// 카페24 글꼴은 상업적 사용·웹폰트 임베딩이 무료로 허용된다(글꼴 자체의 유료 판매만 금지).
const serif = Instrument_Serif({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-xmas-serif",
  display: "swap",
});

const hand = localFont({
  src: "../../../fonts/Cafe24Oneprettynight.woff2",
  variable: "--font-xmas-hand",
  weight: "400",
  display: "swap",
  preload: false,
});

const title = localFont({
  src: "../../../fonts/Cafe24Dongdong.woff2",
  variable: "--font-xmas-ko",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TRI.BE-MAS 2026 — 크루 크리스마스 트리",
  description: "트리를 만들고, 크루원 트리에 카드를 달아주세요. 카드는 12월 25일에 열립니다.",
  // 크루끼리만 쓰는 페이지 — 검색에 잡히지 않게 한다.
  robots: { index: false, follow: false },
};

export default function XmasLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${serif.variable} ${hand.variable} ${title.variable} xmas-root`}>
      <div className="xmas-grain" aria-hidden />
      {children}
    </div>
  );
}
