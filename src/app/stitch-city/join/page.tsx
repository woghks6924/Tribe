import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "STITCH CITY 크루 초대",
  description: "STITCH CITY 크루 초대 링크입니다. 앱에서 열면 초대 코드가 자동으로 채워집니다.",
  // 초대받은 사람만 보는 페이지: 검색에 잡히지 않게 한다
  robots: { index: false, follow: false },
};

// 초대 코드 모양: 영문 대문자·숫자 6자리 (앱의 src/services/invite.ts 와 같다)
const CODE = /^[A-Z0-9]{6}$/;

export default async function StitchCityJoinPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const raw = (await searchParams).code;
  const upper = (Array.isArray(raw) ? raw[0] : raw)?.trim().toUpperCase() ?? "";
  const code = CODE.test(upper) ? upper : null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-10 px-6 py-20 md:py-28">
      <header className="flex flex-col gap-4">
        <span className="text-[11px] tracking-[0.1em] text-ink-faint uppercase">STITCH CITY · crew invite</span>
        <h1 className="font-sans text-3xl font-extrabold tracking-[0.01em]">크루 초대</h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          {code
            ? "STITCH CITY 크루에 초대받았습니다. 아래 버튼으로 앱을 열면 초대 코드가 자동으로 채워집니다."
            : "초대 코드가 없거나 잘못된 주소입니다. 초대한 분에게 링크를 다시 받아 주세요."}
        </p>
      </header>

      {code ? (
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 border-t border-line pt-5">
            <span className="text-[11px] tracking-[0.1em] text-ink-faint uppercase">Invite code · 초대 코드</span>
            <span className="font-sans text-4xl font-extrabold tracking-[0.2em]">{code}</span>
          </div>
          <a
            href={`triberace://join?code=${code}`}
            className="border border-ink bg-ink px-6 py-4 text-center text-sm font-bold tracking-[0.05em] text-[color:var(--color-base)]"
          >
            STITCH CITY 앱에서 열기
          </a>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>위 버튼을 누르면 앱의 크루 탭이 열리고 코드가 채워집니다.</li>
            <li>&ldquo;신청&rdquo;을 누르면 크루장에게 가입 신청이 갑니다.</li>
            <li>크루장이 승인하면 크루에 들어갑니다.</li>
          </ol>
          <p className="text-sm leading-relaxed text-ink-muted">
            버튼을 눌러도 앱이 열리지 않으면 앱이 설치되어 있지 않은 것입니다. 앱을 설치한 뒤 크루 탭에서 위
            코드를 직접 입력해도 됩니다.
          </p>
        </section>
      ) : null}

      <footer className="border-t border-line pt-5 text-sm text-ink-muted">
        <Link href="/stitch-city" className="underline underline-offset-4">
          STITCH CITY 소개
        </Link>
      </footer>
    </div>
  );
}
