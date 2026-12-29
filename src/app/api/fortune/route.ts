import { randomBytes } from "node:crypto";
import { NextResponse, after } from "next/server";
import { prisma } from "@/lib/prisma";
import { type FortuneChart, buildChart, toView, validateInput } from "@/lib/fortune/saju";
import { SECTION_TITLES, completeSections, splitSections } from "@/lib/fortune/sections";
import {
  ReadingUnavailable,
  type ReadingSection,
  type ShareCard,
  streamReading,
  hashIp,
  pickModel,
  readingKey,
} from "@/lib/fortune/reading";

// AI 풀이는 길면 1분 가까이 걸린다. 응답을 보낸 뒤(after)에도 이 시간 안에서 계속 쓴다.
export const maxDuration = 120;

const DAY_MS = 24 * 60 * 60 * 1000;
// 쓰는 중인 풀이가 이 시간을 넘기면 멈춘 것으로 본다(함수가 중간에 끊긴 경우).
const STALE_MS = 130 * 1000;

// FortuneReading.model 칸으로 상태를 구분한다: "pending"(쓰는 중), "failed:<원인>"(실패), 그 밖은 다 쓴 풀이(모델 이름).
const PENDING = "pending";
const FAILED = "failed:";

function failureMessage(code: string): string {
  if (code === "timeout") return "풀이를 쓰는 데 시간이 너무 오래 걸렸어요. 다시 눌러주세요. (timeout)";
  if (code === "length" || code === "format") return `풀이가 끝까지 써지지 않았어요. 다시 눌러주세요. (${code})`;
  return `풀이를 쓰는 데 문제가 생겼어요. 잠시 뒤에 다시 눌러주세요. (${code})`;
}

// 응답을 보낸 뒤에 돌아간다: 풀이를 쓰면서 1.5초마다 지금까지 쓴 글을 저장하고, 다 쓰면 완성본으로 바꾼다.
// 화면은 같은 요청을 되풀이해 저장된 글을 읽어 간다 — 그래서 사용자가 다른 앱에 다녀오거나 화면이 꺼져도 풀이는 끝까지 써진다.
async function writeReading(key: string, chart: FortuneChart, model: string) {
  let lastSaved = 0;
  let saving: Promise<void> = Promise.resolve();
  try {
    const text = await streamReading(chart, model, (soFar) => {
      const now = Date.now();
      if (now - lastSaved < 1500) return;
      lastSaved = now;
      // 쓰다 만 제목 줄("## 타고난 기")은 다 올 때까지 저장하지 않는다.
      const partial = splitSections(soFar.replace(/\n#[^\n]*$/, ""));
      saving = saving
        .then(() => prisma.fortuneReading.updateMany({ where: { key, model: PENDING }, data: { sections: partial } }))
        .then(
          () => undefined,
          () => undefined,
        );
    });
    await saving;
    const sections = completeSections(text);
    if (!sections) throw new ReadingUnavailable("format");
    // 공유 카드에는 생년월일을 짐작할 수 있는 여덟 글자를 넣지 않는다.
    const card: ShareCard = {
      name: chart.name,
      animal: chart.animal,
      oneLine: sections[0].body,
      elements: chart.elements,
      sheepLine: chart.sheepLine,
      noble: chart.noble.zodiacs,
      mates: chart.mates,
      goodMonths: chart.goodMonths,
      restMonth: chart.restMonth,
    };
    await prisma.fortuneReading.update({ where: { key }, data: { model, sections, card } });
  } catch (error) {
    const code = error instanceof ReadingUnavailable ? error.code : "server";
    if (!(error instanceof ReadingUnavailable)) console.error("[fortune] reading failed", error);
    await saving;
    await prisma.fortuneReading
      .update({ where: { key }, data: { model: `${FAILED}${code}` } })
      .catch((e: unknown) => console.error("[fortune] could not record failure", e));
  }
}

// 2027 신년운세.
//  - stage "chart": 사주만 계산해 바로 돌려준다(AI 호출 없음).
//  - stage "reading": 풀이. 화면이 1~2초마다 되풀이해 부른다.
//      { status: "done", sections, shareId } — 다 쓴 풀이(같은 입력은 저장된 풀이를 그대로 돌려준다)
//      { status: "pending", sections }        — 쓰는 중(지금까지 쓴 글)
//      { status: "error", error, code }       — 실패. retry: true 로 다시 부르면 새로 쓴다.
// 입력한 이름·생년월일시는 저장하지 않는다(캐시 키는 해시).
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const input = validateInput(body);
  if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });

  const chart = buildChart(input);
  if (!chart) return NextResponse.json({ error: "없는 날짜예요. 생년월일을 확인해주세요." }, { status: 400 });
  const view = toView(chart);

  if (body.stage !== "reading") return NextResponse.json({ chart: view });

  const key = readingKey(input);
  const ip = (request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const ipHash = hashIp(ip);

  try {
    const row = await prisma.fortuneReading.findUnique({
      where: { key },
      select: { model: true, sections: true, shareId: true, createdAt: true },
    });

    if (row) {
      const sections = (Array.isArray(row.sections) ? row.sections : []) as ReadingSection[];
      const pending = row.model === PENDING;
      const failed = row.model.startsWith(FAILED);

      // 다 쓴 풀이. 예전에 중간에 끊긴 채 저장된 것(섹션이 모자란 것)은 새로 쓴다.
      if (!pending && !failed && sections.length === SECTION_TITLES.length) {
        return NextResponse.json({ status: "done", sections, shareId: row.shareId });
      }
      if (pending && Date.now() - row.createdAt.getTime() < STALE_MS) {
        return NextResponse.json({ status: "pending", sections });
      }
      // 실패했거나 멈춘 풀이 — 화면이 다시 써 달라고 할 때만 새로 쓴다(끝없이 되풀이되지 않게).
      if ((failed || pending) && body.retry !== true) {
        const code = failed ? row.model.slice(FAILED.length) : "timeout";
        return NextResponse.json({ status: "error", error: failureMessage(code), code });
      }
      await prisma.fortuneReading.delete({ where: { key } }).catch(() => undefined);
    }

    const since = new Date(Date.now() - DAY_MS);
    const [mine, all] = await Promise.all([
      prisma.fortuneReading.count({ where: { ipHash, createdAt: { gte: since } } }),
      prisma.fortuneReading.count({ where: { createdAt: { gte: since } } }),
    ]);
    if (mine >= Number(process.env.FORTUNE_PER_IP ?? 6)) {
      return NextResponse.json({ error: "오늘은 여기까지 볼 수 있어요. 내일 다시 찾아와 주세요." }, { status: 429 });
    }
    if (all >= Number(process.env.FORTUNE_DAILY_CAP ?? 3000)) {
      return NextResponse.json({ error: "오늘 준비한 풀이가 모두 나갔어요. 내일 다시 찾아와 주세요." }, { status: 429 });
    }

    // "쓰는 중" 표시를 먼저 남긴다. 같은 입력으로 동시에 두 번 눌러도 풀이는 한 번만 쓴다(key가 겹치면 만들기가 실패한다).
    const created = await prisma.fortuneReading
      .create({
        data: {
          key,
          ipHash,
          animal: chart.animal.key,
          model: PENDING,
          sections: [],
          shareId: randomBytes(8).toString("base64url"),
          card: {},
        },
      })
      .then(
        () => true,
        () => false,
      );
    if (created) {
      const model = pickModel(all);
      after(() => writeReading(key, chart, model));
    }
    return NextResponse.json({ status: "pending", sections: [] });
  } catch (error) {
    console.error("[fortune] reading request failed", error);
    return NextResponse.json(
      { error: "풀이를 준비하는 데 문제가 생겼어요. 잠시 뒤에 다시 눌러주세요. (db)" },
      { status: 503 },
    );
  }
}
