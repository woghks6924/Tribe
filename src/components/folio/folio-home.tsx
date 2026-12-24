"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FolioNav } from "@/components/folio/folio-nav";
import { folioInstagramDmUrl, type FolioPhotoData, type FolioSettingsData } from "@/lib/folio-shared";

type Chapter = {
  slug: "sports" | "wedding" | "events";
  label: string;
  blurb: string;
  count: number;
  photos: FolioPhotoData[];
};

const SLIDE_MS = 5000;

export function FolioHome({
  settings,
  hero,
  chapters,
  children,
}: {
  settings: FolioSettingsData;
  hero: FolioPhotoData[];
  chapters: Chapter[];
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [tone, setTone] = useState("black");
  const [slide, setSlide] = useState(0);

  // 스크롤 위치를 각 구간의 진행률(--p, 0~1)로 바꿔 CSS에 넘긴다. 움직임은 전부 CSS가 계산한다.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const tracked = Array.from(root.querySelectorAll<HTMLElement>("[data-progress]"));
    const zones = Array.from(root.querySelectorAll<HTMLElement>("[data-zone]"));
    let frame = 0;

    const measure = () => {
      for (const el of tracked) {
        const track = el.querySelector<HTMLElement>(".fh-track");
        if (track) {
          el.style.setProperty("--travel", String(Math.max(0, track.scrollWidth - window.innerWidth)));
        }
      }
    };

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of tracked) {
        const rect = el.getBoundingClientRect();
        const span = rect.height - vh;
        const p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
        el.style.setProperty("--p", p.toFixed(4));
      }
      let next = "black";
      for (const z of zones) {
        const rect = z.getBoundingClientRect();
        if (rect.top <= vh * 0.5 && rect.bottom > vh * 0.5) next = z.dataset.zone ?? "black";
      }
      setTone(next);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (hero.length <= 1 || settings.heroVideoUrl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setSlide((i) => (i + 1) % hero.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [hero.length, settings.heroVideoUrl]);

  const clients = settings.clients
    .split("\n")
    .map((c) => c.trim())
    .filter(Boolean);

  return (
    <div ref={rootRef} className="folio-tone" data-tone={tone}>
      <FolioNav artistName={settings.artistName} />

      <main>
        <section className="fh-hero" data-progress data-zone="black" aria-label={`${settings.artistName} 소개`}>
          <div className="fh-hero-sticky">
            <div className="fh-hero-media">
              {settings.heroVideoUrl ? (
                <video
                  src={settings.heroVideoUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0">
                  {hero.map((photo, i) => (
                    <div key={photo.id} className="fh-hero-slide" data-on={i === slide}>
                      <Image
                        src={photo.imageUrl}
                        alt={photo.title || `${settings.artistName} 대표 사진 ${i + 1}`}
                        fill
                        priority={i === 0}
                        sizes="100vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
              <div className="fh-hero-shade" />
            </div>

            <h1 className="fh-hero-name">{settings.artistName}</h1>
            <p className="fh-hero-tag whitespace-pre-line">{settings.tagline}</p>
            <span className="fh-hero-cue" aria-hidden>
              아래로 스크롤
            </span>

            <div className="fh-hero-intro">
              <p className="whitespace-pre-line text-xl leading-[1.6] font-semibold md:text-[1.75rem] md:leading-[1.55]">
                {settings.intro}
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px] md:mt-8 md:text-[16px]">
                {chapters.map((c) => (
                  <Link key={c.slug} href={`/hwanb/${c.slug}`} className="folio-link">
                    {c.label} 사진
                  </Link>
                ))}
                <Link href="/hwanb/contact" className="folio-link">
                  촬영 문의
                </Link>
              </div>
            </div>
          </div>
        </section>

        {chapters.map((c) => (
          <section key={c.slug} className="fh-chapter" data-progress data-zone={c.slug} aria-labelledby={`fh-${c.slug}`}>
            <div className="fh-chapter-sticky">
              <div className="fh-chapter-head">
                <h2
                  id={`fh-${c.slug}`}
                  className={`fh-chapter-title ${c.slug === "wedding" ? "folio-serif !font-normal !tracking-[-0.07em]" : ""}`}
                >
                  {c.label}
                </h2>
                <div className="fh-chapter-side">
                  <p>{c.blurb}</p>
                </div>
              </div>
              <div className="fh-track-scroll">
                <div className="fh-track">
                  {c.photos.map((photo) => (
                    <Link
                      key={photo.id}
                      href={`/hwanb/${c.slug}`}
                      className="fh-frame"
                      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                      aria-label={`${c.label} 사진 전체 보기`}
                    >
                      <Image
                        src={photo.imageUrl}
                        alt={photo.title || `${c.label} 사진`}
                        width={photo.width}
                        height={photo.height}
                        sizes="(min-width: 768px) 45vw, 80vw"
                      />
                    </Link>
                  ))}
                  <Link href={`/hwanb/${c.slug}`} className="fh-more">
                    <span className="text-sm">{c.count}장</span>
                    <span className="text-2xl leading-snug font-extrabold md:text-3xl">
                      {c.label} 사진
                      <br />
                      전체 보기
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        ))}

        <section data-zone="black" className="px-[6vw] pt-[18svh] pb-[12svh] md:px-[4vw]">
          <h2 className="text-[17vw] leading-[0.9] font-extrabold tracking-[-0.045em] md:text-[11vw]">촬영 문의</h2>
          <div className="mt-12 grid gap-14 md:mt-16 md:grid-cols-[1.2fr_1fr_1fr] md:gap-10">
            <div className="flex flex-col gap-6">
              <p className="max-w-md text-[16px] leading-[1.7]">
                날짜와 장소, 어떤 촬영인지 알려주시면 답변드립니다. 인스타그램 DM과 메일 모두 받습니다.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={folioInstagramDmUrl(settings.instagramHandle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="folio-btn folio-btn-solid"
                >
                  인스타그램 DM 보내기
                </a>
                <a href={`mailto:${settings.email}`} className="folio-btn">
                  메일 보내기
                </a>
                <Link href="/hwanb/contact" className="folio-btn">
                  문의 내용 작성하기
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-sm opacity-60">가격</h3>
              <ul className="mt-4 flex flex-col gap-2 text-xl font-semibold">
                {chapters.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/hwanb/pricing?c=${c.slug}`} className="hover:opacity-60">
                      {c.label} 가격 보기
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {clients.length > 0 && (
              <div>
                <h3 className="text-sm opacity-60">함께한 곳</h3>
                <ul className="mt-4 flex flex-col gap-2 text-xl font-semibold">
                  {clients.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </main>

      {children}
    </div>
  );
}
