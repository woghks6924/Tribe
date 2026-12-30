"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { STAT_LABEL, STAT_ORDER, typeBySlug, type SportType } from "@/lib/sport-type/data";
import { buzz, fireConfetti, prefersReducedMotion } from "./effects";
import { renderSportTypeStory } from "./story-image";

const BASE = "/running/sport-type";
const INSTAGRAM = "https://www.instagram.com/tri.be_seoul/";

function Mate({ kind, slug, why, extra }: { kind: string; slug: string; why: string; extra?: string }) {
  const mate = typeBySlug(slug);
  if (!mate) return null;
  return (
    <Link className="st-mate" href={`${BASE}/${mate.slug}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 그림 */}
      <img src={`/sport-type/${mate.slug}.webp`} alt={`${mate.animal} 캐릭터`} loading="lazy" />
      <div>
        <p className="st-mate-kind">{kind}</p>
        <p className="st-mate-name st-display">{mate.title}</p>
        <p className="st-mate-why">{why}</p>
        {extra && <p className="st-mate-why">추천 운동: {extra}</p>}
      </div>
    </Link>
  );
}

// own: 방금 테스트를 마친 본인 화면(색종이·공유·다시 하기). shared: 공유 주소로 들어온 화면.
export function SportTypeResult({
  type,
  mode,
  onRetry,
}: {
  type: SportType;
  mode: "own" | "shared";
  onRetry?: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const [statsOn, setStatsOn] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const best = typeBySlug(type.best);

  useEffect(() => {
    const id = window.setTimeout(() => setStatsOn(true), 350);
    let stop = () => undefined as void;
    if (mode === "own" && confettiRef.current) {
      buzz([30, 40, 30, 40, 80]);
      stop = fireConfetti(confettiRef.current);
    }
    return () => {
      window.clearTimeout(id);
      stop();
    };
  }, [mode]);

  // 손가락·마우스 위치에 따라 카드가 기울고 광택이 움직인다.
  function tilt(event: React.PointerEvent<HTMLElement>) {
    const card = cardRef.current;
    if (!card || prefersReducedMotion()) return;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--st-ry", `${(px * 14).toFixed(2)}deg`);
    card.style.setProperty("--st-rx", `${(-py * 10).toFixed(2)}deg`);
    card.style.setProperty("--st-sx", `${(100 - (px + 0.5) * 100).toFixed(1)}%`);
  }
  function untilt() {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--st-ry", "0deg");
    card.style.setProperty("--st-rx", "0deg");
    card.style.setProperty("--st-sx", "120%");
  }

  async function shareStory() {
    if (busy || !rootRef.current) return;
    setBusy(true);
    setNote("");
    try {
      const blob = await renderSportTypeStory(rootRef.current, type);
      const file = new File([blob], `tribe-sport-type-${type.slug}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setNote("이미지를 저장했어요. 스토리에 올려보세요.");
      }
    } catch (error) {
      // 공유 창을 그냥 닫은 경우는 알리지 않는다.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNote("이미지를 만들지 못했어요. 잠시 후 다시 시도해 주세요.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function shareLink() {
    const url = `${window.location.origin}${BASE}/${type.slug}`;
    const text = `나는 ${type.title}(${type.animal})! 너는 무슨 운동 동물이야?`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "운동 유형 테스트", text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("링크를 복사했어요.");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNote("링크를 복사하지 못했어요.");
      }
    }
  }

  return (
    <div className="st-result" ref={rootRef}>
      {mode === "own" && <canvas className="st-confetti" ref={confettiRef} aria-hidden="true" />}

      <section
        className="st-box st-card"
        ref={cardRef}
        onPointerMove={tilt}
        onPointerLeave={untilt}
        aria-label={`운동 유형: ${type.title}`}
      >
        <span className="st-card-tag st-display">{mode === "own" ? "나의 운동 유형" : "운동 유형 도감"}</span>
        <div className="st-card-art">
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 그림 */}
          <img src={`/sport-type/${type.slug}.webp`} alt={`${type.animal} 캐릭터 피규어`} />
        </div>
        <div className="st-card-body">
          <p className="st-card-animal">{type.animal}</p>
          <h1 className="st-card-name st-display">{type.title}</h1>
          <p className="st-card-line">“{type.oneLine}”</p>
        </div>
      </section>

      <section className="st-box st-panel st-rise">
        <h2 className="st-display">이런 사람</h2>
        <p>{type.about}</p>
        <div className="st-chips" aria-label="찰떡 종목">
          {type.sports.map((sport) => (
            <span className="st-chip" key={sport}>
              {sport}
            </span>
          ))}
        </div>
      </section>

      <section className="st-box st-panel st-rise">
        <h2 className="st-display">능력치</h2>
        <div className="st-stats">
          {STAT_ORDER.map((key) => (
            <div className="st-stat" key={key}>
              <span>{STAT_LABEL[key]}</span>
              <div className="st-stat-bar" role="img" aria-label={`${STAT_LABEL[key]} ${type.stats[key]}`}>
                <i style={{ width: statsOn ? `${type.stats[key]}%` : 0 }} />
              </div>
              <span className="st-stat-num">{type.stats[key]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="st-box st-panel st-rise">
        <h2 className="st-display">속마음</h2>
        <div className="st-says">
          <p className="st-say">
            <b>운동 나가는 이유</b>
            {type.go}
          </p>
          <p className="st-say">
            <b>안 나가는 핑계</b>
            {type.skip}
          </p>
        </div>
      </section>

      <section className="st-box st-panel st-rise">
        <h2 className="st-display">운동 궁합</h2>
        <div className="st-mates">
          <Mate kind="찰떡 파트너" slug={type.best} why={type.bestWhy} extra={type.bestSport} />
          <Mate kind="의외로 잘 맞음" slug={type.surprise} why={type.surpriseWhy} />
          <Mate kind="같이 하면 삐걱" slug={type.clash} why={type.clashWhy} />
        </div>
      </section>

      <section className="st-box st-panel st-follow st-rise" aria-label="TRI.BE RUN CLUB 인스타그램">
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 그림 */}
        <img src={`/sport-type/${best?.slug ?? type.best}.webp`} alt="" loading="lazy" />
        <div>
          <h2 className="st-display">찰떡 파트너, 어디서 찾지?</h2>
          <p>
            {best ? `${best.title} 같은 사람` : "같이 운동할 사람"}, TRI.BE RUN CLUB에 있을지도 몰라요. 같이 뛰는 소식과 다음
            테스트는 인스타그램에 올라옵니다.
          </p>
        </div>
        <a
          className="st-btn st-btn--light st-btn--small st-display"
          href={INSTAGRAM}
          target="_blank"
          rel="noreferrer"
          onClick={() => buzz(12)}
        >
          @tri.be_seoul 팔로우하기
        </a>
      </section>

      <div className="st-actions">
        {mode === "own" ? (
          <>
            <button className="st-btn st-display" type="button" onClick={shareStory} disabled={busy}>
              {busy ? "이미지 만드는 중…" : "스토리 이미지로 자랑하기"}
            </button>
            <div className="st-actions-row">
              <button className="st-btn st-btn--light st-btn--small st-display" type="button" onClick={shareLink}>
                링크 공유
              </button>
              <button className="st-btn st-btn--light st-btn--small st-display" type="button" onClick={onRetry}>
                다시 하기
              </button>
            </div>
          </>
        ) : (
          <Link className="st-btn st-display" href={BASE}>
            나도 테스트하기
          </Link>
        )}
        <p className="st-note" aria-live="polite">
          {note}
        </p>
      </div>

      <p className="st-foot">
        TRI.BE RUN CLUB ·{" "}
        <a href={INSTAGRAM} target="_blank" rel="noreferrer">
          @tri.be_seoul
        </a>
      </p>
    </div>
  );
}
