import type { Metadata } from "next";
import Link from "next/link";
import { STITCH_CITY_CONTACT, STITCH_CITY_UPDATED } from "../contact";

export const metadata: Metadata = {
  title: "Privacy Policy — STITCH CITY by Tri.be",
  description: "How STITCH CITY, the running game by Tri.be, collects, uses, stores and deletes personal data, including workout data from Apple Health and Garmin Connect.",
};

type Block = { title: string; ko: string; items: string[] };

const BLOCKS: Block[] = [
  {
    title: "1. Who we are",
    ko: "운영자",
    items: [
      "STITCH CITY is an iOS running game operated by Tri.be (Seoul, Republic of Korea). Tri.be is the controller of the personal data described here.",
      "This policy covers the STITCH CITY app and its servers. The Tri.be online store has its own terms.",
    ],
  },
  {
    title: "2. Data we collect",
    ko: "수집하는 정보",
    items: [
      "Account: your email address (or the identifier provided by Apple or Kakao sign-in) and the nickname you choose.",
      "Crew: the crew you create or join, your role in it, and a crew logo if a crew leader uploads one.",
      "Workouts from Apple Health, only after you grant permission in iOS: workout type, start time, duration, distance, route (GPS), average heart rate, active energy, step count and elevation gain. The app only reads from Apple Health. It never writes to it.",
      "Workouts from Garmin Connect, only if you choose to connect your Garmin account: activity summaries and activity files, which include type, start time, duration, distance, GPS route, heart rate, cadence and elevation. We do not request all-day health data such as sleep, stress or body composition.",
      "Location while you use live exploration, only after you grant permission in iOS. It is used on your device to show what is around you and to mark the streets you pass.",
      "Game progress: stitches, patterns, pets, items and the list of street segments you have sewn.",
    ],
  },
  {
    title: "3. How we use it",
    ko: "이용 목적",
    items: [
      "To run the game for you: turning workouts into stitches and experience, and sewing the streets you ran onto your map.",
      "To run crew features: showing crew members each other's nickname and weekly totals such as distance, time and number of workouts.",
      "To keep the service working and to fix errors.",
      "We do not sell personal data. We do not use it for advertising. We do not use workout or health data to train AI models, and we do not send it to third-party analytics or AI services.",
    ],
  },
  {
    title: "4. Who can see your data",
    ko: "공개 범위와 제3자 제공",
    items: [
      "Members of your crew can see your nickname and weekly totals. Your GPS routes, heart rate and other detailed workout data are not shown to other users.",
      "We share data with no third parties except the service providers that host it for us (see section 5), or where the law requires it.",
    ],
  },
  {
    title: "5. Where it is stored",
    ko: "보관 위치와 처리 위탁",
    items: [
      "Most game progress is stored on your device.",
      "Account, crew and connected-service data is stored with Supabase (database, authentication and file storage) on our behalf. Access is restricted by row-level security rules and data is encrypted in transit.",
      "Data received from Garmin is stored only on our servers and on your own device.",
    ],
  },
  {
    title: "6. How long we keep it",
    ko: "보유 기간",
    items: [
      "We keep your data while your account exists.",
      "When you disconnect Garmin, we stop receiving new data and delete the Garmin data we hold for you within 30 days.",
      "When you delete your account, we delete your account, crew membership and workout data within 30 days, except where the law requires us to keep it longer.",
    ],
  },
  {
    title: "7. Your choices",
    ko: "이용자의 권리",
    items: [
      "You can refuse or withdraw Apple Health and location permissions at any time in iOS Settings. The game still works with reduced features.",
      "You can disconnect Garmin at any time in the app or from your Garmin Connect account settings.",
      "You can ask us for a copy of your data, to correct it, or to delete it by writing to the contact address below.",
    ],
  },
  {
    title: "8. Children",
    ko: "아동",
    items: ["STITCH CITY is not directed at children under 14 and we do not knowingly collect their data."],
  },
  {
    title: "9. Changes",
    ko: "변경",
    items: ["If we change this policy we will update this page and the date above. For significant changes we will also tell you in the app."],
  },
];

export default function StitchCityPrivacyPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-20 md:py-28">
      <header className="flex flex-col gap-4">
        <Link href="/stitch-city" className="text-[11px] tracking-[0.1em] text-ink-faint uppercase hover:text-ink">
          ← STITCH CITY
        </Link>
        <h1 className="font-sans text-3xl font-extrabold md:text-4xl">Privacy Policy</h1>
        <p className="text-sm text-ink-muted">STITCH CITY by Tri.be · 개인정보 처리방침</p>
        <p className="text-xs text-ink-faint">Last updated: {STITCH_CITY_UPDATED}</p>
      </header>

      {BLOCKS.map((b) => (
        <section key={b.title} className="flex flex-col gap-3 border-t border-line pt-6">
          <h2 className="font-sans text-lg font-extrabold">{b.title}</h2>
          <p className="text-xs text-ink-faint">{b.ko}</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-ink-muted">
            {b.items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ))}

      <section className="flex flex-col gap-3 border-t border-line pt-6">
        <h2 className="font-sans text-lg font-extrabold">10. Contact</h2>
        <p className="text-xs text-ink-faint">문의</p>
        <p className="text-sm text-ink-muted">Tri.be · Seoul, Republic of Korea</p>
        <p className="text-sm text-ink-muted">{STITCH_CITY_CONTACT}</p>
      </section>
    </div>
  );
}
