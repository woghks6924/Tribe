import type { Metadata } from "next";
import localFont from "next/font/local";
import { getFolioSettings } from "@/lib/folio";
import "./folio.css";

export const dynamic = "force-dynamic";

// 눈누(noonnu.cc)에서 고른 서체. 둘 다 SIL OFL — 상업적 사용·웹 임베딩 가능.
// 페이퍼로지: 사이트 전체 / 마루 부리: 웨딩(르플루스냅) 제목.
const paperlogy = localFont({
  src: [
    { path: "../../fonts/Paperlogy-4Regular.woff2", weight: "400" },
    { path: "../../fonts/Paperlogy-6SemiBold.woff2", weight: "600" },
    { path: "../../fonts/Paperlogy-8ExtraBold.woff2", weight: "800" },
  ],
  variable: "--font-paperlogy",
  display: "swap",
});

const maruBuri = localFont({
  src: "../../fonts/MaruBuri-Regular.woff2",
  variable: "--font-maru",
  weight: "400",
  display: "swap",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getFolioSettings();
  const description = s.tagline.replace(/\n/g, " ");
  return {
    title: { default: `${s.artistName} — 스포츠, 웨딩, 행사 사진`, template: `%s — ${s.artistName}` },
    description,
    openGraph: { title: `${s.artistName} — 스포츠, 웨딩, 행사 사진`, description, type: "website" },
  };
}

export default function FolioLayout({ children }: { children: React.ReactNode }) {
  return <div className={`folio-root ${paperlogy.variable} ${maruBuri.variable}`}>{children}</div>;
}
