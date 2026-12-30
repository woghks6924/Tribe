import type { Metadata } from "next";
import { Jua } from "next/font/google";
import "./sport-type.css";

// /running/sport-type 전용 서체 — 제목과 버튼에 쓰는 둥근 한글 서체(주아, OFL). 본문은 사이트 기본 서체.
const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-sport-display",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "나는 무슨 운동 동물? — 운동 유형 테스트 | TRI.BE RUN CLUB",
  description: "운동할 때의 나를 16문항으로 알아보는 테스트. 16가지 운동 동물 중 내 캐릭터를 뽑아 보세요.",
  openGraph: {
    title: "나는 무슨 운동 동물? — 운동 유형 테스트",
    description: "16문항으로 뽑는 나의 운동 동물 캐릭터",
    images: ["/sport-type/penguin.webp"],
  },
};

export default function SportTypeLayout({ children }: { children: React.ReactNode }) {
  return <div className={jua.variable}>{children}</div>;
}
