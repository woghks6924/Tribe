import type { Metadata } from "next";
import { Gowun_Batang } from "next/font/google";
import "./fortune.css";

// /running/fortune 전용 서체 — 제목과 풀이 본문에 쓰는 한글 명조(고운바탕, OFL). 나머지는 사이트 기본 서체.
const batang = Gowun_Batang({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-fortune-serif",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "2027 신년운세 — 나의 일주 동물 | TRI.BE RUN CLUB",
  description: "이름과 태어난 날로 보는 2027 정미년 신년운세. 나의 일주 동물과 한 해 풀이를 확인해 보세요.",
};

export default function FortuneLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${batang.variable} fo-root`}>{children}</div>;
}
