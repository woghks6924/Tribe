import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { ShareCard } from "@/lib/fortune/reading";
import { ELEMENTS, ELEMENT_KO } from "@/lib/fortune/saju";

export const dynamic = "force-dynamic";

const FILL = { wood: "#3f8f86", fire: "#d2503c", earth: "#d3a03a", metal: "#b9b3a6", water: "#33312e" } as const;

// 공유 주소 — 일주 동물 카드와 한 줄만 보여준다(전체 풀이와 생년월일은 보이지 않는다).
async function loadCard(id: string): Promise<ShareCard | null> {
  if (!/^[A-Za-z0-9_-]{6,24}$/.test(id)) return null;
  const row = await prisma.fortuneReading.findUnique({ where: { shareId: id }, select: { card: true } }).catch(() => null);
  return (row?.card as ShareCard | undefined) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = await loadCard(id);
  if (!card) return { title: "2027 신년운세 | TRI.BE RUN CLUB" };
  const title = `${card.name}님은 ${card.animal.label} — 2027 신년운세`;
  return {
    title,
    description: `“${card.oneLine}” 나의 일주 동물도 확인해 보세요.`,
    robots: { index: false, follow: false },
    openGraph: { title, description: card.oneLine, images: [`/fortune/animals/${card.animal.key}.jpg`] },
  };
}

export default async function FortuneSharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await loadCard(id);
  if (!card) notFound();
  const max = Math.max(1, ...ELEMENTS.map((e) => card.elements[e]));

  return (
    <div className="fo-wrap">
      <div className="fo-top">
        <Link href="/running">TRI.BE RUN CLUB</Link>
        <span>2027 丁未</span>
      </div>

      <section className="fo-card fo-animal" aria-label={`${card.name}님의 일주 동물`}>
        <div className="fo-animal-art">
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 그림 */}
          <img src={`/fortune/animals/${card.animal.key}.jpg`} alt={`${card.animal.label} 그림`} />
        </div>
        <div className="fo-animal-body">
          <span className="fo-kicker">{card.name}님의 일주 동물</span>
          <h1 className="fo-animal-name">{card.animal.label}</h1>
          <p className="fo-oneline">“{card.oneLine}”</p>
          <p className="fo-sheep">{card.sheepLine}</p>
        </div>
      </section>

      <section className="fo-card">
        <h2 className="fo-h2">다섯 기운</h2>
        <div className="fo-elements">
          {ELEMENTS.map((e) => (
            <div key={e} className="fo-el">
              <span>{ELEMENT_KO[e]}</span>
              <div className="fo-el-track">
                <div className="fo-el-fill" style={{ width: `${(card.elements[e] / max) * 100}%`, background: FILL[e] }} />
              </div>
              <b>{card.elements[e]}</b>
            </div>
          ))}
        </div>
        <p className="fo-note" style={{ marginTop: 14 }}>
          {card.name}님을 돕는 띠는 {card.noble.join(" · ")}, 잘 맞는 띠는 {card.mates.join(" · ")}예요.
        </p>
      </section>

      <div className="fo-actions">
        <Link className="fo-btn fo-btn-seal" href="/running/fortune">
          나도 내 운세 보기
        </Link>
        <a className="fo-btn fo-btn-line" href="https://www.instagram.com/tri.be_seoul/" target="_blank" rel="noopener noreferrer">
          @tri.be_seoul 팔로우하기
        </a>
      </div>

      <p className="fo-foot">재미로 보는 운세예요. TRI.BE RUN CLUB이 만들었어요.</p>
    </div>
  );
}
