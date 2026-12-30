import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SportTypeResult } from "@/components/sport-type/result";
import { TYPES, typeBySlug } from "@/lib/sport-type/data";

// 공유 주소 — 유형 하나의 카드와 궁합을 보여준다. 주소에는 동물 이름만 들어간다.
export function generateStaticParams() {
  return TYPES.map((type) => ({ slug: type.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const type = typeBySlug(slug);
  if (!type) return { title: "운동 유형 테스트 | TRI.BE RUN CLUB" };
  const title = `${type.title} (${type.animal}) — 운동 유형 테스트`;
  const description = `“${type.oneLine}” 나는 무슨 운동 동물일까? 16문항으로 뽑아 보세요.`;
  return {
    title,
    description,
    openGraph: { title, description, images: [`/sport-type/${type.slug}.webp`] },
  };
}

export default async function SportTypeSharedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const type = typeBySlug(slug);
  if (!type) notFound();
  const style = { "--st-bg": type.bg, "--st-on": type.ink } as CSSProperties;

  return (
    <div className="st-root" style={style}>
      <div className="st-wrap">
        <div className="st-top">
          <Link href="/running">TRI.BE RUN CLUB</Link>
          <span>운동 유형 테스트</span>
        </div>
        <SportTypeResult type={type} mode="shared" />
      </div>
    </div>
  );
}
