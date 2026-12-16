import type { Metadata } from "next";
import Link from "next/link";
import { STITCH_CITY_CONTACT, STITCH_CITY_UPDATED } from "../contact";

export const metadata: Metadata = {
  title: "Privacy Policy — STITCH CITY by Tri.be",
  description:
    "How STITCH CITY, the running game by Tri.be, collects, uses, stores, shares and deletes personal data, including workout data from Apple Health and Garmin Connect.",
  // 메뉴에 걸지 않고 검색에도 잡히지 않게 한다(주소를 아는 사람만 본다)
  robots: { index: false, follow: false },
};

type Block = { en: string; ko: string; itemsEn: string[]; itemsKo: string[] };

const BLOCKS: Block[] = [
  {
    en: "1. Who we are",
    ko: "1. 운영자",
    itemsEn: [
      "STITCH CITY is an iOS running game operated by Tri.be (Seoul, Republic of Korea). Tri.be decides how and why the personal data described here is processed.",
      "This policy covers the STITCH CITY app and its servers. It applies from the date shown above.",
    ],
    itemsKo: [
      "STITCH CITY는 Tri.be(대한민국 서울)가 운영하는 iOS 러닝 게임입니다. 이 방침에 적힌 개인정보의 처리 목적과 방법은 Tri.be가 정합니다.",
      "이 방침은 STITCH CITY 앱과 서버에 적용되며, 위에 적힌 날짜부터 시행합니다.",
    ],
  },
  {
    en: "2. What we collect, and why",
    ko: "2. 수집하는 항목과 목적",
    itemsEn: [
      "Account (required): your email address, or the identifier provided by Sign in with Apple, and the nickname you choose. Used to sign you in and to show your name to your crew and on game leaderboards.",
      "Crew (optional): the crew you create or join, your role in it, the crew name, and a crew logo if a crew leader uploads one (a single image the leader picks from their photo library; the app does not read any other photos). Used to run crew features.",
      "Apple Health workouts (optional, only after you grant permission in iOS): workout type, start time, duration, distance, GPS route, average heart rate, active energy, step count and elevation gain. Used to turn your workouts into in-game progress. These are read on your device. Only a summary of each workout is sent to our servers: date, type, indoor or outdoor, distance, duration and the city districts it passed through. Step counts, heart rate and GPS routes from Apple Health stay on your device. The app only reads from Apple Health and never writes to it.",
      "Garmin Connect activities (optional, only if you connect your Garmin account): activity summaries and activity files, which include type, start time, duration, distance, GPS route, heart rate, cadence and elevation. Used for the same purpose as Apple Health workouts. We do not request all-day health data such as sleep, stress, body composition or menstrual cycle data.",
      "Location (optional, only after you grant permission in iOS, and only while live exploration is running): used on your device to show what is around you and to mark the streets you pass. Your live location is not sent to our servers.",
      "Crew territory (optional, only if you are in a crew): the 500-metre map cells your outdoor workouts passed through. Used for the weekly crew territory game.",
      "Game progress: level, stitches, patterns, pets and items are saved to your account on our servers so that you can continue after reinstalling the app or changing phones. The lines of the routes you ran and the streets you have sewn are kept on your device only.",
      "Game scores: your best score in each mini-game. Used for leaderboards.",
      "Energy gifts between crew members: who sent a gift to whom and on which day. Used to deliver the gift and to apply the daily limits. No message or other content is attached.",
      "Things you post: short messages on the December tree event, reports you send about a crew name, crew logo or tree message, and the list of users you have blocked. Used to show the event, to review reported content and to hide content from users you blocked.",
      "We collect only what these purposes need. We do not collect contacts, your photo library (other than a crew logo image a crew leader chooses to upload), advertising identifiers or payment card data in the app.",
    ],
    itemsKo: [
      "계정(필수): 이메일 주소 또는 Apple 로그인이 제공하는 식별자, 직접 정한 닉네임. 로그인, 크루 내 이름 표시, 게임 순위판의 이름 표시에 씁니다.",
      "크루(선택): 만들거나 가입한 크루, 크루 내 역할, 크루 이름, 크루장이 올린 로고(크루장이 사진 보관함에서 직접 고른 그림 한 장이며, 앱은 그 밖의 사진을 읽지 않습니다). 크루 기능에 씁니다.",
      "건강 앱 운동 기록(선택, iOS에서 권한을 허용한 경우에만): 운동 종류, 시작 시각, 시간, 거리, 경로(GPS), 평균 심박, 활동 에너지, 걸음 수, 오른 높이. 운동을 게임 진행으로 바꾸는 데 씁니다. 이 정보는 기기에서 읽습니다. 서버로 보내는 것은 운동별 요약(날짜, 종류, 실내·야외, 거리, 시간, 지나간 구)뿐이며, 건강 앱의 걸음 수·심박·GPS 경로는 기기 밖으로 보내지 않습니다. 앱은 건강 앱을 읽기만 하고 쓰지 않습니다.",
      "가민 커넥트 활동(선택, 가민 계정을 직접 연결한 경우에만): 활동 요약과 활동 파일(종류, 시작 시각, 시간, 거리, GPS 경로, 심박, 케이던스, 고도). 건강 앱 운동 기록과 같은 목적으로 씁니다. 수면·스트레스·체성분·월경 주기 같은 종일 건강 데이터는 요청하지 않습니다.",
      "위치(선택, iOS에서 권한을 허용하고 실시간 탐험을 켠 동안에만): 기기 안에서 주변을 보여주고 지나간 길을 표시하는 데 씁니다. 실시간 위치는 서버로 보내지 않습니다.",
      "크루 땅따먹기(선택, 크루에 들어가 있는 경우에만): 야외 운동이 지나간 500m 크기의 지도 칸. 주간 크루 땅따먹기에 씁니다.",
      "게임 진행: 레벨, 스티치, 도안, 펫, 아이템을 서버의 계정에 저장합니다. 앱을 다시 설치하거나 기기를 바꿔도 이어서 할 수 있게 하기 위한 것입니다. 달린 길의 선과 꿰맨 길은 기기에만 보관합니다.",
      "게임 기록: 미니게임별 최고 기록. 순위판에 씁니다.",
      "크루원끼리의 번개 선물: 누가 누구에게 어느 날 보냈는지. 선물을 전달하고 하루 횟수 제한을 적용하는 데 씁니다. 메시지나 다른 내용은 붙지 않습니다.",
      "직접 올린 내용: 12월 트리 행사의 짧은 메시지, 크루 이름·로고·트리 메시지에 대해 보낸 신고, 내가 차단한 이용자 목록. 행사 화면 표시, 신고 내용 확인, 차단한 이용자의 내용을 가리는 데 씁니다.",
      "위 목적에 필요한 것만 수집합니다. 앱에서 연락처, 사진 보관함(크루장이 직접 골라 올린 크루 로고 한 장 제외), 광고 식별자, 결제 카드 정보는 수집하지 않습니다.",
    ],
  },
  {
    en: "3. Health and location data",
    ko: "3. 건강·위치 정보",
    itemsEn: [
      "Workout, heart-rate and location data are sensitive. We process them only with your explicit consent, given separately for each source (Apple Health, Garmin Connect, location), and only to provide the game features you use.",
      "You can withdraw each consent at any time (section 8). The rest of the game keeps working.",
    ],
    itemsKo: [
      "운동·심박·위치 정보는 민감한 정보입니다. 출처별(건강 앱, 가민 커넥트, 위치)로 따로 받은 명시적 동의가 있을 때만, 이용하는 게임 기능을 제공하는 데에만 처리합니다.",
      "각 동의는 언제든 철회할 수 있습니다(8항). 철회해도 나머지 기능은 그대로 쓸 수 있습니다.",
    ],
  },
  {
    en: "4. What we never do",
    ko: "4. 하지 않는 일",
    itemsEn: [
      "We do not sell personal data.",
      "We do not use personal data for advertising or share it with advertisers or data brokers.",
      "We do not use workout or health data to train AI models, and we do not send it to third-party analytics or AI services.",
      "We do not make automated decisions about you that have legal or similarly significant effects.",
    ],
    itemsKo: [
      "개인정보를 판매하지 않습니다.",
      "개인정보를 광고에 쓰거나 광고주·데이터 중개업자에게 제공하지 않습니다.",
      "운동·건강 정보를 AI 모델 학습에 쓰지 않으며, 외부 분석·AI 서비스로 보내지 않습니다.",
      "이용자에게 법적 효력이나 그에 준하는 중대한 영향을 주는 자동화된 결정을 하지 않습니다.",
    ],
  },
  {
    en: "5. Who can see your data",
    ko: "5. 공개 범위와 제3자 제공",
    itemsEn: [
      "Members of your crew can see your nickname and weekly totals (distance, time, number of workouts). GPS routes, heart rate and other detailed workout data are never shown to other users.",
      "Game leaderboards show your nickname and your best score in each mini-game to members of your crew and to other signed-in users.",
      "Crew names and crew logos can be seen by other signed-in users, for example when they search for a crew or in the crew territory game. Tree messages can be seen by members of the same crew.",
      "Data received from Garmin is used only inside STITCH CITY for your own account and is not transferred to any other party.",
      "We do not provide personal data to third parties, except to the service provider in section 6 that hosts it for us, or when the law requires it. If the law requires disclosure we will tell you unless we are prohibited from doing so.",
    ],
    itemsKo: [
      "같은 크루의 크루원은 닉네임과 주간 합계(거리, 시간, 운동 횟수)를 볼 수 있습니다. GPS 경로, 심박 등 자세한 운동 정보는 다른 이용자에게 보여주지 않습니다.",
      "게임 순위판에는 닉네임과 미니게임별 최고 기록이 같은 크루의 크루원과 로그인한 다른 이용자에게 보입니다.",
      "크루 이름과 크루 로고는 크루 찾기, 크루 땅따먹기 등에서 로그인한 다른 이용자에게 보입니다. 트리 메시지는 같은 크루의 크루원에게 보입니다.",
      "가민에서 받은 정보는 본인 계정의 STITCH CITY 기능에만 쓰며 다른 곳에 넘기지 않습니다.",
      "6항의 수탁자와 법령이 요구하는 경우를 빼고는 개인정보를 제3자에게 제공하지 않습니다. 법령에 따라 제공하게 되면 금지된 경우가 아닌 한 알려 드립니다.",
    ],
  },
  {
    en: "6. Where it is stored and who processes it for us",
    ko: "6. 보관 위치와 처리 위탁·국외 이전",
    itemsEn: [
      "Game progress is stored on your own device, and a copy is saved to your account on our servers (see section 2).",
      "Account, crew, game and connected-service data is hosted for us by Supabase, Inc. (database, authentication and file storage). Supabase processes it only on our instructions. Its servers may be located outside the Republic of Korea, so this data may be transferred abroad over an encrypted connection when you use the service and kept there for the periods in section 7.",
      "We do not use any other processor for personal data.",
    ],
    itemsKo: [
      "게임 진행은 이용자 기기에 저장하고, 사본을 서버의 계정에 저장합니다(2항 참고).",
      "계정·크루·게임·연동 서비스 정보는 Supabase, Inc.(데이터베이스, 인증, 파일 저장)에 위탁해 보관합니다. Supabase는 Tri.be의 지시에 따라서만 처리합니다. 서버가 대한민국 밖에 있을 수 있어, 서비스를 이용할 때 이 정보가 암호화된 연결로 국외로 이전되어 7항의 기간 동안 보관될 수 있습니다.",
      "그 밖의 개인정보 처리 수탁자는 없습니다.",
    ],
  },
  {
    en: "7. How long we keep it, and how we delete it",
    ko: "7. 보유 기간과 파기",
    itemsEn: [
      "We keep your data while your account exists.",
      "When you disconnect Garmin, or revoke access from your Garmin account, we stop receiving new data and delete the Garmin data we hold for you within 30 days.",
      "When you delete your account, we delete your account, crew membership, workout data, saved game progress, game scores, energy gift records and the messages and reports you posted within 30 days, unless a law requires us to keep specific records longer. In that case we keep only those records, separately, for the required period.",
      "Deleted data is erased from our database and storage so that it cannot be restored. Data on your device is removed when you delete the app.",
    ],
    itemsKo: [
      "계정이 있는 동안 보관합니다.",
      "가민 연결을 해제하거나 가민 계정에서 접근을 철회하면 새 정보 수신을 멈추고, 보관 중인 가민 정보를 30일 안에 삭제합니다.",
      "계정을 삭제하면 계정, 크루 가입 정보, 운동 정보, 저장된 게임 진행, 게임 기록, 번개 선물 기록, 직접 올린 메시지와 신고를 30일 안에 삭제합니다. 법령이 보관을 요구하는 기록은 그 기록만 따로, 정해진 기간 동안 보관합니다.",
      "삭제한 정보는 복구할 수 없게 데이터베이스와 저장소에서 지웁니다. 기기에 저장된 정보는 앱을 지우면 함께 지워집니다.",
    ],
  },
  {
    en: "8. Your rights and choices",
    ko: "8. 이용자의 권리",
    itemsEn: [
      "You can ask to access, correct, delete or receive a copy of your data, and to restrict or object to its processing. Write to the contact address below. We answer within 10 days.",
      "You can delete your account in the app or by writing to us.",
      "You can withdraw Apple Health and location permissions at any time in iOS Settings.",
      "You can disconnect Garmin at any time in the app, or from your Garmin Connect account settings.",
      "Exercising these rights is free and does not affect your use of the remaining features. You may also complain to your data protection authority. In Korea this is the Personal Information Protection Commission (privacy.go.kr, tel. 182).",
    ],
    itemsKo: [
      "개인정보의 열람, 정정, 삭제, 사본 제공, 처리 정지를 요구할 수 있습니다. 아래 문의 주소로 연락하면 10일 안에 답합니다.",
      "계정은 앱 안에서 또는 문의 주소로 요청해 삭제할 수 있습니다.",
      "건강 앱과 위치 권한은 iOS 설정에서 언제든 철회할 수 있습니다.",
      "가민 연결은 앱 안에서 또는 가민 커넥트 계정 설정에서 언제든 해제할 수 있습니다.",
      "권리 행사는 무료이며 나머지 기능 이용에 불이익이 없습니다. 개인정보 침해에 대해서는 개인정보보호위원회(privacy.go.kr, 국번 없이 182) 등에 신고하거나 상담할 수 있습니다.",
    ],
  },
  {
    en: "9. How we protect it",
    ko: "9. 안전성 확보 조치",
    itemsEn: [
      "All traffic between the app and our servers is encrypted (TLS), and stored data is encrypted at rest by our hosting provider.",
      "Database access is limited by row-level security rules, so an account can read and change only its own data and its own crew's shared data.",
      "Administrative access is limited to the people who operate the service, and secret keys are never included in the app.",
      "If a breach affects your personal data, we will notify you and the competent authority without undue delay, as the law requires.",
    ],
    itemsKo: [
      "앱과 서버 사이의 모든 통신은 암호화(TLS)하며, 저장된 정보는 호스팅 사업자가 암호화해 보관합니다.",
      "데이터베이스는 행 단위 보안 규칙으로 접근을 제한해, 각 계정은 자기 정보와 자기 크루의 공유 정보만 읽고 고칠 수 있습니다.",
      "관리자 접근은 서비스 운영자로 한정하고, 비밀 키는 앱에 넣지 않습니다.",
      "개인정보 유출이 발생하면 법령에 따라 지체 없이 이용자와 관계 기관에 알립니다.",
    ],
  },
  {
    en: "10. Children",
    ko: "10. 아동",
    itemsEn: ["STITCH CITY is not directed at children under 14, and we do not knowingly collect their data. If we learn that we have, we delete it."],
    itemsKo: ["STITCH CITY는 만 14세 미만 아동을 대상으로 하지 않으며, 알면서 그 정보를 수집하지 않습니다. 수집한 사실을 알게 되면 삭제합니다."],
  },
  {
    en: "11. Changes to this policy",
    ko: "11. 방침의 변경",
    itemsEn: ["When we change this policy we update this page and its date at least 7 days before the change takes effect. For changes that affect your rights, such as new data items or new recipients, we give at least 30 days' notice in the app and ask for consent again where the law requires it."],
    itemsKo: ["방침을 바꿀 때는 시행 7일 전까지 이 페이지와 날짜를 고쳐 알립니다. 수집 항목이나 제공 대상이 늘어나는 등 이용자 권리에 영향을 주는 변경은 30일 전에 앱에서 알리고, 법령상 필요한 경우 동의를 다시 받습니다."],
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
        <p className="text-xs text-ink-faint">Effective / 시행일: {STITCH_CITY_UPDATED}</p>
      </header>

      {BLOCKS.map((b) => (
        <section key={b.en} className="flex flex-col gap-4 border-t border-line pt-6">
          <h2 className="font-sans text-lg font-extrabold">{b.en}</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-ink-muted">
            {b.itemsEn.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <h3 className="pt-2 text-sm font-bold text-ink-muted">{b.ko}</h3>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-[13px] leading-relaxed text-ink-faint">
            {b.itemsKo.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ))}

      <section className="flex flex-col gap-3 border-t border-line pt-6">
        <h2 className="font-sans text-lg font-extrabold">12. Contact</h2>
        <p className="text-sm text-ink-muted">
          Privacy contact (개인정보 보호 담당): Tri.be · Seoul, Republic of Korea
        </p>
        <p className="text-sm text-ink-muted">{STITCH_CITY_CONTACT}</p>
      </section>
    </div>
  );
}
