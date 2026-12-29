import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { ReadingSection, ShareCard } from "@/lib/fortune/reading";
import { ELEMENTS, ELEMENT_KO } from "@/lib/fortune/saju";

export const dynamic = "force-dynamic";

const FILL = { wood: "#3f8f86", fire: "#d2503c", earth: "#d3a03a", metal: "#b9b3a6", water: "#33312e" } as const;

// 공유 주소에서 함께 보여주는 풀이 — 기질과 총운까지만. 일·재물·사랑 등 나머지는 보여주지 않는다.
const SHARED_TITLES = ["타고난 기질", "2027 총운"];

// 공유 주소 — 일주 동물 카드, 한 줄, 기질·총운까지 보여준다(나머지 풀이와 생년월일은 보이지 않는다).
async function loadShared(id: string): Promise<{ card: ShareCard; sections: ReadingSection[] } | null> {
  if (!/^[A-Za-z0-9_-]{6,24}$/.test(id)) return null;
  const row = await prisma.fortuneReading
    .findUnique({ where: { shareId: id }, select: { card: true, sections: true, model: true } })
    .catch(() => null);
  // 쓰는 중이거나 실패한 풀이는 공유 페이지로 보여주지 않는다.
  if (!row?.card || row.model === "pending" || row.model.startsWith("failed:")) return null;
  if (typeof (row.card as { name?: unknown }).name !== "string") return null;
  const all = Array.isArray(row.sections) ? (row.sections as ReadingSection[]) : [];
  return { card: row.card as ShareCard, sections: all.filter((s) => SHARED_TITLES.includes(s.title)) };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const card = (await loadShared(id))?.card;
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
  const shared = await loadShared(id);
  if (!shared) notFound();
  const { card, sections } = shared;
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

      {card.goodMonths && card.restMonth && (
        <section className="fo-card">
          <h2 className="fo-h2">2027 달력</h2>
          <div className="fo-months">
            {card.goodMonths.map((m) => (
              <span key={m} className="fo-chip is-good">
                {m}월 좋은 달
              </span>
            ))}
            <span className="fo-chip">{card.restMonth}월 쉬어 갈 달</span>
          </div>
        </section>
      )}

      {sections.length > 0 && (
        <section className="fo-reading" aria-label="2027 풀이">
          {sections.map((s) => (
            <article key={s.title} className="fo-section">
              <h3>{s.title}</h3>
              {s.body
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => (
                  <p key={line}>{line}</p>
                ))}
            </article>
          ))}
          <p className="fo-note">일 · 재물 · 사랑 · 결혼 · 건강 · 사업 · 진급 풀이는 본인만 볼 수 있어요.</p>
        </section>
      )}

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
