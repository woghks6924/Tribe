import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";
import "./xmas.css";

// /running/christmas 전용 서체 — 포인트용 이탤릭 세리프와 카드 손글씨(카페24 고운밤). 나머지는 사이트 기본 서체.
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

export const metadata: Metadata = {
  title: "TRI.BE-MAS 2026 — 크루 크리스마스 트리",
  description: "내 트리를 만들고 링크를 공유해 카드를 받아보세요. 카드는 12월 25일에 열립니다.",
  // 크루끼리만 쓰는 페이지 — 검색에 잡히지 않게 한다.
  robots: { index: false, follow: false },
};

export default function XmasLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${serif.variable} ${hand.variable} xmas-root`}>
      <div className="xmas-grain" aria-hidden />
      {children}
    </div>
  );
}
