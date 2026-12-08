import type { Metadata } from "next";
import Link from "next/link";
import { STITCH_CITY_CONTACT } from "./contact";

export const metadata: Metadata = {
  title: "STITCH CITY by Tri.be — Run, stitch, collect",
  description:
    "STITCH CITY is a running game for iOS by Tri.be. Every kilometre you run becomes stitches that complete embroidery patterns and sew the streets you ran onto a quilt map of the city.",
  // 메뉴에 걸지 않고 검색에도 잡히지 않게 한다(주소를 아는 사람만 본다)
  robots: { index: false, follow: false },
};

const FEATURES = [
  {
    en: "Run to earn stitches",
    ko: "달린 만큼 스티치를 받습니다",
    body: "Outdoor runs, treadmill runs and other workouts are converted into stitches: 10 stitches per kilometre run, or per 10 minutes of other exercise.",
  },
  {
    en: "Stitch patterns, collect pets",
    ko: "도안을 수놓아 펫을 얻습니다",
    body: "Spend stitches on embroidery patterns. A finished pattern becomes a knitted pet that runs alongside your character.",
  },
  {
    en: "Sew your city",
    ko: "달린 길이 지도에 꿰매집니다",
    body: "When a workout includes a GPS route, the streets you ran are sewn onto a quilt-style map of Seoul. Each street is sewn once, so new routes fill in more of the city.",
  },
  {
    en: "Run with your crew",
    ko: "크루와 함께 달립니다",
    body: "Join a running crew, cheer each other on and take part in weekly crew challenges scored by average effort per member.",
  },
];

export default function StitchCityPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-16 px-6 py-20 md:py-28">
      <header className="flex flex-col gap-5">
        <span className="text-[11px] tracking-[0.1em] text-ink-faint uppercase">iOS app · in development</span>
        <h1 className="font-sans text-4xl font-extrabold tracking-[0.01em] md:text-5xl">STITCH CITY</h1>
        <p className="text-sm tracking-[0.05em] text-ink-muted">by Tri.be</p>
        <p className="text-base leading-relaxed text-ink-muted">
          STITCH CITY is a running game for iPhone made by Tri.be, a running crew and apparel brand based in
          Seoul. It turns the running you already do into progress: stitches, embroidered pets and a map of
          the streets you have covered.
        </p>
        <p className="text-sm leading-relaxed text-ink-muted">
          STITCH CITY는 서울의 러닝 크루이자 러닝 의류 브랜드인 Tri.be가 만드는 아이폰용 러닝 게임입니다.
          달린 기록이 스티치가 되고, 스티치로 도안을 수놓아 펫을 얻고, 달린 길이 도시 지도 위에 바느질 자국으로
          남습니다.
        </p>
      </header>

      <section className="flex flex-col gap-8">
        <h2 className="text-[11px] tracking-[0.1em] text-ink-faint uppercase">What it does</h2>
        <ul className="grid gap-8 md:grid-cols-2">
          {FEATURES.map((f) => (
            <li key={f.en} className="flex flex-col gap-2 border-t border-line pt-5">
              <h3 className="font-sans text-lg font-extrabold">{f.en}</h3>
              <p className="text-xs text-ink-faint">{f.ko}</p>
              <p className="text-sm leading-relaxed text-ink-muted">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-[11px] tracking-[0.1em] text-ink-faint uppercase">Workout data</h2>
        <p className="text-sm leading-relaxed text-ink-muted">
          The app reads workouts only with your permission. On iPhone it reads workouts from Apple Health.
          We are adding an optional connection to Garmin Connect so that runs recorded on a Garmin watch,
          including their GPS route, arrive automatically. Workout data is used only to run the game for
          you and your crew. It is never sold and never used for advertising.
        </p>
        <p className="text-sm leading-relaxed text-ink-muted">
          How we handle data is described in the{" "}
          <Link href="/stitch-city/privacy" className="underline underline-offset-4 hover:text-ink">
            STITCH CITY Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-[11px] tracking-[0.1em] text-ink-faint uppercase">Status &amp; business model</h2>
        <p className="text-sm leading-relaxed text-ink-muted">
          STITCH CITY is in closed testing with members of the Tri.be running crew ahead of a public iOS
          release. The app is free to use and shows no advertising. Tri.be is a running apparel brand, and
          its revenue comes from apparel sold in the Tri.be store.
        </p>
      </section>

      <section className="flex flex-col gap-3 border-t border-line pt-8">
        <h2 className="text-[11px] tracking-[0.1em] text-ink-faint uppercase">Contact</h2>
        <p className="text-sm text-ink-muted">Tri.be · Seoul, Republic of Korea</p>
        <p className="text-sm text-ink-muted">{STITCH_CITY_CONTACT}</p>
        <p className="text-xs text-ink-faint">Map data © OpenStreetMap contributors.</p>
      </section>
    </div>
  );
}
