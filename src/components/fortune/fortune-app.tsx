"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChartView, Element, Pillar } from "@/lib/fortune/saju";
import { type ReadingSection, TRAILER_MARK, completeSections, splitSections } from "@/lib/fortune/sections";
import { ELEMENT_FILL, renderFortuneStory } from "./story-image";

const INSTAGRAM_URL = "https://www.instagram.com/tri.be_seoul/";
const UNLOCK_KEY = "tribe-fortune-2027-unlocked";
// 팔로우 버튼을 누르기 전에도 보여주는 섹션 수(한 줄·기질·총운).
const FREE_SECTIONS = 3;

const ELEMENT_ORDER: Element[] = ["wood", "fire", "earth", "metal", "water"];
const ELEMENT_LABEL: Record<Element, string> = { wood: "나무", fire: "불", earth: "흙", metal: "쇠", water: "물" };

const YEARS = Array.from({ length: 2026 - 1930 + 1 }, (_, i) => 2026 - i);
const WRITING_LINES = [
  "여덟 글자를 펼치는 중…",
  "2027년 붉은 양의 기운을 겹쳐 보는 중…",
  "열두 달을 하나씩 짚어 보는 중…",
  "풀이를 붓으로 옮겨 적는 중…",
];

type Form = {
  name: string;
  calendar: "solar" | "lunar";
  leap: boolean;
  year: string;
  month: string;
  day: string;
  timeUnknown: boolean;
  time: string; // "HH:MM" (24시간)
};

const EMPTY: Form = {
  name: "",
  calendar: "solar",
  leap: false,
  year: "",
  month: "",
  day: "",
  timeUnknown: false,
  time: "",
};

// 민화풍 구름 — 첫 화면에서 천천히 흘러간다.
function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 48" fill="none">
      <path
        d="M8 36c-6 0-6-9 1-10 0-9 12-12 17-5 3-9 18-10 21 0 7-5 17 0 15 8 8-1 10 8 3 9-4 1-8-2-9-4-3 5-12 5-15 1-4 4-12 4-15-1-4 4-12 5-18 2Z"
        fill="#dfe7e6"
        stroke="#8fa3a6"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M30 30c3-3 8-3 10 0M58 31c3-3 8-2 9 1" stroke="#8fa3a6" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function PillarBox({ label, pillar, me, order }: { label: string; pillar: Pillar; me?: boolean; order: number }) {
  return (
    <div className={`fo-pillar${me ? " is-me" : ""}`} style={{ animationDelay: `${order * 140}ms` }}>
      <small>{label}</small>
      {pillar ? (
        <>
          <b>
            {pillar.stem}
            {pillar.branch}
          </b>
          <span>{pillar.ko}</span>
        </>
      ) : (
        <>
          <b>·</b>
          <span>모름</span>
        </>
      )}
    </div>
  );
}

function SectionBody({ body }: { body: string }) {
  const lines = body.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length > 0 && lines.every((l) => l.startsWith("- "))) {
    return (
      <ul>
        {lines.map((l) => (
          <li key={l}>{l.slice(2)}</li>
        ))}
      </ul>
    );
  }
  return (
    <>
      {lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </>
  );
}

export function FortuneApp() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [chart, setChart] = useState<ChartView | null>(null);
  const [sections, setSections] = useState<ReadingSection[] | null>(null);
  const [readingError, setReadingError] = useState("");
  const [writingLine, setWritingLine] = useState(0);
  // 풀이가 흘러오는 중인지 — 오는 대로 화면에 보여준다.
  const [streaming, setStreaming] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [artOk, setArtOk] = useState(true);
  const [share, setShare] = useState<{ blob: Blob; src: string } | null>(null);
  const [shareNote, setShareNote] = useState("");
  const [shareId, setShareId] = useState<string | null>(null);
  // 동물 그림을 누르면 폴짝 뛰고 복(福)이 튄다 — 누른 횟수를 키로 써서 애니메이션을 다시 돌린다.
  const [pokes, setPokes] = useState(0);
  // 팔로우 버튼을 눌러 인스타그램에 다녀왔는지 — 다녀오면 "팔로우했어요" 확인 버튼을 보여준다.
  const [visited, setVisited] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장값은 화면이 뜬 뒤에만 읽을 수 있다.
      if (localStorage.getItem(UNLOCK_KEY) === "1") setUnlocked(true);
    } catch {
      /* 저장소를 못 쓰는 브라우저 — 잠금 상태로 둔다 */
    }
  }, []);

  const writing = !!chart && !readingError && (streaming || !sections);
  const done = !!sections && !streaming;
  useEffect(() => {
    if (!writing) return;
    const id = setInterval(() => setWritingLine((n) => (n + 1) % WRITING_LINES.length), 2600);
    return () => clearInterval(id);
  }, [writing]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const payload = useCallback(
    () => ({
      name: form.name,
      calendar: form.calendar,
      leap: form.calendar === "lunar" && form.leap,
      year: Number(form.year),
      month: Number(form.month),
      day: Number(form.day),
      hour: form.timeUnknown || !form.time ? null : Number(form.time.slice(0, 2)),
      minute: form.timeUnknown || !form.time ? 0 : Number(form.time.slice(3, 5)),
    }),
    [form],
  );

  // attempt: 형식이 어긋났거나 중간에 끊기면 한 번만 조용히 다시 시도한다.
  const fetchReading = useCallback(
    async (attempt = 0): Promise<void> => {
      setReadingError("");
      setSections(null);
      setStreaming(false);
      const fail = (message: string, retryable: boolean) => {
        setStreaming(false);
        if (retryable && attempt === 0) return fetchReading(1);
        setSections(null);
        setReadingError(message);
      };
      try {
        const res = await fetch("/api/fortune", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...payload(), stage: "reading" }),
        });

        // 저장된 풀이(또는 오류)는 JSON으로 한 번에 온다.
        if ((res.headers.get("content-type") ?? "").includes("application/json")) {
          const data = (await res.json().catch(() => ({}))) as {
            sections?: ReadingSection[];
            shareId?: string | null;
            error?: string;
          };
          if (!res.ok || !data.sections) return fail(data.error ?? "풀이를 불러오지 못했어요. 잠시 뒤에 다시 눌러주세요.", false);
          setSections(data.sections);
          setShareId(data.shareId ?? null);
          return;
        }
        if (!res.ok || !res.body) return fail("풀이를 불러오지 못했어요. 잠시 뒤에 다시 눌러주세요.", true);

        // 새로 쓰는 풀이는 글이 오는 대로 보여준다.
        setStreaming(true);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let received = "";
        for (;;) {
          const { done: finished, value } = await reader.read();
          if (finished) break;
          received += decoder.decode(value, { stream: true });
          const mark = received.indexOf(TRAILER_MARK);
          // 쓰다 만 제목 줄("## 타고난 기")은 다 올 때까지 보여주지 않는다.
          const soFar = (mark >= 0 ? received.slice(0, mark) : received).replace(/\n#[^\n]*$/, "");
          const partial = splitSections(soFar);
          if (partial.length > 0) setSections(partial);
        }
        const mark = received.indexOf(TRAILER_MARK);
        if (mark < 0) return fail("풀이를 받다가 연결이 끊겼어요. 다시 눌러주세요.", true);
        const result = JSON.parse(received.slice(mark + 1)) as { ok?: boolean; shareId?: string | null; error?: string; code?: string };
        const complete = completeSections(received.slice(0, mark));
        if (!result.ok || !complete) {
          return fail(result.error ?? "풀이를 불러오지 못했어요. 다시 눌러주세요.", result.code === "format" || result.code === "timeout");
        }
        setSections(complete);
        setShareId(result.shareId ?? null);
        setStreaming(false);
      } catch {
        return fail("연결이 끊겼어요. 다시 눌러주세요.", true);
      }
    },
    [payload],
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    if (!form.name.trim()) return setError("이름을 적어주세요.");
    if (!form.year || !form.month || !form.day) return setError("생년월일을 골라주세요.");
    if (!form.timeUnknown && !/^\d{2}:\d{2}$/.test(form.time)) {
      return setError("태어난 시간을 입력하거나 '태어난 시간을 몰라요'에 체크해주세요.");
    }
    setBusy(true);
    try {
      const res = await fetch("/api/fortune", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload(), stage: "chart" }),
      });
      const data = (await res.json().catch(() => ({}))) as { chart?: ChartView; error?: string };
      if (!res.ok || !data.chart) {
        setError(data.error ?? "잠시 뒤에 다시 시도해주세요.");
        return;
      }
      setArtOk(true);
      setChart(data.chart);
      window.scrollTo({ top: 0 });
      void fetchReading();
    } catch {
      setError("연결이 끊겼어요. 다시 시도해주세요.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setChart(null);
    setSections(null);
    setReadingError("");
    setShareId(null);
    setShareNote("");
    window.scrollTo({ top: 0 });
  }

  function unlock() {
    setUnlocked(true);
    try {
      localStorage.setItem(UNLOCK_KEY, "1");
    } catch {
      /* 저장 못 해도 이번 화면에서는 열린다 */
    }
  }

  const oneLine = sections?.[0]?.body ?? "";

  async function openShare() {
    if (!chart || !rootRef.current) return;
    setShareNote("");
    try {
      const blob = await renderFortuneStory(rootRef.current, chart, oneLine || `2027년, ${chart.animal.label}의 해`);
      setShare({ blob, src: URL.createObjectURL(blob) });
    } catch {
      setShareNote("이미지를 만들지 못했어요. 화면을 캡처해서 올려주세요.");
    }
  }

  function closeShare() {
    if (share) URL.revokeObjectURL(share.src);
    setShare(null);
  }

  async function saveShare() {
    if (!share) return;
    const file = new File([share.blob], "tribe-fortune-2027.png", { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch {
      return; // 공유 창을 닫은 경우
    }
    const a = document.createElement("a");
    a.href = share.src;
    a.download = file.name;
    a.click();
  }

  // 내 결과 카드 주소(동물·한 줄만 보이는 페이지). 저장이 안 된 경우에는 운세 첫 화면 주소를 쓴다.
  async function copyLink() {
    const url = `${window.location.origin}/running/fortune${shareId ? `/s/${shareId}` : ""}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareNote("내 결과 주소를 복사했어요. 카톡이나 스토리 링크 스티커에 붙여 넣어 주세요.");
    } catch {
      setShareNote(url);
    }
  }

  const maxElement = chart ? Math.max(1, ...ELEMENT_ORDER.map((e) => chart.elements[e])) : 1;

  return (
    <div ref={rootRef} className="fo-wrap">
      <div className="fo-top">
        <Link href="/running">TRI.BE RUN CLUB</Link>
        <span>2027 丁未</span>
      </div>

      {!chart && (
        <>
          <div className="fo-clouds" aria-hidden>
            <Cloud className="fo-cloud fo-cloud-a" />
            <Cloud className="fo-cloud fo-cloud-b" />
          </div>
          <header className="fo-hero">
            <span className="fo-seal" aria-hidden>
              丁未年
            </span>
            <div>
              <h1 className="fo-title">
                2027
                <br />
                <em>신년운세</em>
              </h1>
              <p className="fo-lead">
                붉은 양의 해, 나는 어떤 동물일까요. 이름과 태어난 날로 나의 일주 동물과 한 해 풀이를 봅니다.
              </p>
            </div>
          </header>

          <form className="fo-card fo-form" onSubmit={submit} noValidate>
            <label className="fo-field">
              <span className="fo-label">이름</span>
              <input
                className="fo-input"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                maxLength={10}
                autoComplete="off"
                placeholder="홍길동"
              />
            </label>

            <div className="fo-field">
              <span className="fo-label">생년월일</span>
              <div className="fo-seg" role="group" aria-label="달력 종류">
                <button type="button" aria-pressed={form.calendar === "solar"} onClick={() => set("calendar", "solar")}>
                  양력
                </button>
                <button type="button" aria-pressed={form.calendar === "lunar"} onClick={() => set("calendar", "lunar")}>
                  음력
                </button>
              </div>
              <div className="fo-row fo-row-3">
                <select className="fo-select" aria-label="태어난 해" value={form.year} onChange={(e) => set("year", e.target.value)}>
                  <option value="">년</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}년
                    </option>
                  ))}
                </select>
                <select className="fo-select" aria-label="태어난 달" value={form.month} onChange={(e) => set("month", e.target.value)}>
                  <option value="">월</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m}월
                    </option>
                  ))}
                </select>
                <select className="fo-select" aria-label="태어난 날" value={form.day} onChange={(e) => set("day", e.target.value)}>
                  <option value="">일</option>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}일
                    </option>
                  ))}
                </select>
              </div>
              {form.calendar === "lunar" && (
                <label className="fo-check">
                  <input type="checkbox" checked={form.leap} onChange={(e) => set("leap", e.target.checked)} />
                  윤달이에요
                </label>
              )}
            </div>

            <div className="fo-field">
              <span className="fo-label">태어난 시간</span>
              <input
                type="time"
                className="fo-input fo-time"
                aria-label="태어난 시간"
                value={form.time}
                disabled={form.timeUnknown}
                onChange={(e) => set("time", e.target.value)}
              />
              <p className="fo-note">칸을 눌러 시와 분을 직접 입력하세요. 분 단위까지 적을 수 있어요.</p>
              <label className="fo-check">
                <input type="checkbox" checked={form.timeUnknown} onChange={(e) => set("timeUnknown", e.target.checked)} />
                태어난 시간을 몰라요
              </label>
            </div>

            {error && (
              <p role="alert" className="fo-error">
                {error}
              </p>
            )}

            <button type="submit" className="fo-btn fo-btn-seal" disabled={busy}>
              {busy ? "사주를 펼치는 중…" : "내 운세 보기"}
            </button>
            <p className="fo-note">입력한 이름과 생년월일시는 풀이를 만드는 데만 쓰고 저장하지 않아요.</p>
          </form>
        </>
      )}

      {chart && (
        <>
          <section className="fo-card fo-animal" aria-label="나의 일주 동물">
            {artOk && (
              <button
                type="button"
                className="fo-animal-art"
                onClick={() => setPokes((n) => n + 1)}
                aria-label={`${chart.animal.label} 쓰다듬기`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- 정적 그림이고, 스토리 이미지에도 같은 파일을 쓴다. */}
                <img
                  key={pokes}
                  className={pokes > 0 ? "is-poked" : undefined}
                  src={`/fortune/animals/${chart.animal.key}.jpg`}
                  alt={`${chart.animal.label} 그림`}
                  onError={() => setArtOk(false)}
                />
                <span className="fo-stamp" aria-hidden>
                  丁未年
                </span>
                {pokes > 0 && (
                  <span key={`b${pokes}`} className="fo-burst" aria-hidden>
                    {Array.from({ length: 8 }, (_, i) => (
                      <i key={i} style={{ "--a": `${i * 45}deg` } as React.CSSProperties}>
                        福
                      </i>
                    ))}
                  </span>
                )}
              </button>
            )}
            <div className="fo-animal-body">
              <span className="fo-kicker">{chart.name}님의 일주 동물</span>
              <h1 className="fo-animal-name">{chart.animal.label}</h1>
              {oneLine && <p className="fo-oneline">“{oneLine}”</p>}
              <p className="fo-sheep">{chart.sheepLine}</p>
              <p className="fo-zodiac">
                띠는 <b>{chart.zodiac}</b>, 일주 동물은 <b>{chart.animal.label}</b>
                <br />
                띠는 태어난 해로, 일주 동물은 태어난 날로 정해져서 서로 다를 수 있어요.
              </p>
            </div>
          </section>

          <section className="fo-card">
            <h2 className="fo-h2">사주 여덟 글자</h2>
            <div className="fo-pillars">
              <PillarBox label="시" pillar={chart.pillars.hour} order={3} />
              <PillarBox label="일 · 나" pillar={chart.pillars.day} me order={2} />
              <PillarBox label="월" pillar={chart.pillars.month} order={1} />
              <PillarBox label="년" pillar={chart.pillars.year} order={0} />
            </div>
            <p className="fo-note" style={{ marginTop: 10 }}>
              나를 뜻하는 글자는 {chart.dayMaster.stem}({chart.dayMaster.ko}) — {chart.dayMaster.image} 같은 사람이에요.
            </p>
          </section>

          <section className="fo-card">
            <h2 className="fo-h2">다섯 기운</h2>
            <div className="fo-elements">
              {ELEMENT_ORDER.map((e) => (
                <div key={e} className="fo-el">
                  <span>{ELEMENT_LABEL[e]}</span>
                  <div className="fo-el-track">
                    <div
                      className="fo-el-fill"
                      style={{ width: `${(chart.elements[e] / maxElement) * 100}%`, background: ELEMENT_FILL[e] }}
                    />
                  </div>
                  <b>{chart.elements[e]}</b>
                </div>
              ))}
            </div>
            <h2 className="fo-h2" style={{ marginTop: 20 }}>
              2027 달력
            </h2>
            <div className="fo-months">
              {chart.goodMonths.map((m) => (
                <span key={m} className="fo-chip is-good">
                  {m}월 좋은 달
                </span>
              ))}
              <span className="fo-chip">{chart.restMonth}월 쉬어 갈 달</span>
            </div>
          </section>

          <section className="fo-card">
            <h2 className="fo-h2">2027 나의 귀인</h2>
            <div className="fo-noble">
              <div>
                <small>나를 돕는 띠</small>
                {chart.noble.zodiacs.map((z) => (
                  <b key={z}>{z}</b>
                ))}
              </div>
              <div>
                <small>잘 맞는 띠</small>
                {chart.mates.map((z) => (
                  <b key={z}>{z}</b>
                ))}
              </div>
              <div>
                <small>부딪히기 쉬운 띠</small>
                <b>{chart.clash}</b>
              </div>
            </div>
            <p className="fo-note" style={{ marginTop: 10 }}>
              {chart.noble.yearIsNoble
                ? "2027년은 양띠 해, 바로 내 귀인의 해예요. 도와주는 사람을 만나기 쉬운 한 해예요."
                : "주변에 이 띠인 사람이 있다면 올해 한 번 더 챙겨 보세요."}
            </p>
          </section>

          {readingError && (
            <div className="fo-card fo-form">
              <p role="alert" className="fo-error">
                {readingError}
              </p>
              <button type="button" className="fo-btn fo-btn-ink" onClick={() => void fetchReading()}>
                풀이 다시 불러오기
              </button>
            </div>
          )}

          {sections && (
            <section className="fo-reading" aria-label="2027 풀이">
              {sections.slice(1, FREE_SECTIONS).map((s) => (
                <article key={s.title} className="fo-section">
                  <h3>{s.title}</h3>
                  <SectionBody body={s.body} />
                </article>
              ))}

              {sections.length <= FREE_SECTIONS ? null : unlocked ? (
                sections.slice(FREE_SECTIONS).map((s) => (
                  <article key={s.title} className="fo-section">
                    <h3>{s.title}</h3>
                    <SectionBody body={s.body} />
                  </article>
                ))
              ) : (
                <div className="fo-locked">
                  <div className="fo-locked-body fo-reading" aria-hidden>
                    {sections.slice(FREE_SECTIONS, FREE_SECTIONS + 3).map((s) => (
                      <article key={s.title} className="fo-section">
                        <h3>{s.title}</h3>
                        <SectionBody body={s.body} />
                      </article>
                    ))}
                  </div>
                  <div className="fo-gate">
                    <p>
                      <strong>일·재물·사랑·결혼·건강·사업·진급</strong>
                      <br />
                      나머지 풀이와 월별 운세가 남아 있어요.
                    </p>
                    {visited ? (
                      <>
                        <p>팔로우하셨나요? 새해 러닝 소식으로 보답할게요.</p>
                        <button type="button" className="fo-btn fo-btn-seal" onClick={unlock}>
                          네, 팔로우했어요 — 전체 보기
                        </button>
                        <a className="fo-textlink" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                          인스타그램 다시 열기
                        </a>
                      </>
                    ) : (
                      <a
                        className="fo-btn fo-btn-seal"
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setVisited(true)}
                      >
                        @tri.be_seoul 팔로우하고 전체 보기
                      </a>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          {writing && (
            <div className="fo-writing" role="status">
              <div className="fo-brush" aria-hidden />
              <span>{WRITING_LINES[writingLine]}</span>
              <span className="fo-note">{streaming ? "쓰는 대로 보여 드리고 있어요." : "풀이는 30초쯤 걸려요."}</span>
            </div>
          )}

          {done && (
            <div className="fo-actions">
              <button type="button" className="fo-btn fo-btn-ink" onClick={() => void openShare()}>
                스토리용 이미지 만들기
              </button>
              {shareNote && !share && <p className="fo-note">{shareNote}</p>}
              <button type="button" className="fo-btn fo-btn-line" onClick={() => void copyLink()}>
                내 결과 주소 복사
              </button>
              <button type="button" className="fo-btn fo-btn-line" onClick={reset}>
                다른 사람 운세 보기
              </button>
            </div>
          )}

          <section className="fo-crew">
            <span className="fo-kicker" style={{ color: "rgba(244,237,220,0.6)" }}>
              이 운세를 만든 곳
            </span>
            <h3>TRI.BE RUN CLUB</h3>
            <p>
              서울에서 함께 달리는 러닝 크루예요. 새해 러닝 일정과 다음 이벤트 소식은 인스타그램에서 가장 먼저 전해요.
              결과를 스토리에 올릴 땐 @tri.be_seoul을 태그해 주세요.
            </p>
            <a
              className="fo-btn fo-btn-seal"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setVisited(true)}
            >
              인스타그램 팔로우하기
            </a>
            <Link className="fo-btn fo-btn-line" href="/running">
              러닝 일정 보기
            </Link>
          </section>
        </>
      )}

      {chart && done && (
        <a className="fo-follow-bar" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" onClick={() => setVisited(true)}>
          <span>
            <b>TRI.BE RUN CLUB</b> 새해 러닝 소식 받기
          </span>
          <em>팔로우</em>
        </a>
      )}

      <p className="fo-foot">
        재미로 보는 운세예요. 중요한 결정은 스스로의 판단으로 해 주세요.
        <br />
        풀이는 AI가 사주 계산 결과를 바탕으로 썼어요.
      </p>

      {share && (
        <div className="fo-modal" role="dialog" aria-modal="true" aria-label="스토리용 이미지" onClick={closeShare}>
          <div className="fo-modal-box" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 브라우저에서 방금 그린 이미지(blob) */}
            <img src={share.src} alt="스토리용 운세 이미지" />
            <button type="button" className="fo-btn fo-btn-seal" onClick={() => void saveShare()}>
              이미지 저장 · 공유
            </button>
            <button type="button" className="fo-btn fo-btn-line" onClick={() => void copyLink()}>
내 결과 주소 복사
            </button>
            {shareNote && <p className="fo-note">{shareNote}</p>}
            <p className="fo-note">스토리에 올릴 때 @tri.be_seoul을 태그해 주세요.</p>
            <button type="button" className="fo-textlink" onClick={closeShare}>
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
