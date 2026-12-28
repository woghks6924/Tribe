import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildChart, toView, validateInput } from "@/lib/fortune/saju";
import { TRAILER_MARK, completeSections } from "@/lib/fortune/sections";
import {
  ReadingUnavailable,
  type ReadingSection,
  type ShareCard,
  streamReading,
  hashIp,
  pickModel,
  readingKey,
} from "@/lib/fortune/reading";

// AI 풀이는 길면 수십 초가 걸린다.
export const maxDuration = 120;

const DAY_MS = 24 * 60 * 60 * 1000;

// 2027 신년운세.
//  - stage "chart": 사주만 계산해 바로 돌려준다(AI 호출 없음).
//  - stage "reading": 풀이까지. 저장해 둔 풀이가 있으면 JSON으로 바로, 없으면 쓰는 대로 흘려보낸다(text/plain).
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
  const since = new Date(Date.now() - DAY_MS);

  // 캐시·횟수 제한은 DB가 잠깐 안 되더라도 풀이 자체는 나가게 한다(그 경우 저장만 건너뛴다).
  let dbOk = true;
  let usedToday = 0;
  try {
    const cached = await prisma.fortuneReading.findUnique({ where: { key }, select: { sections: true, shareId: true } });
    if (cached) {
      return NextResponse.json({ chart: view, sections: cached.sections as ReadingSection[], shareId: cached.shareId });
    }

    const [mine, all] = await Promise.all([
      prisma.fortuneReading.count({ where: { ipHash, createdAt: { gte: since } } }),
      prisma.fortuneReading.count({ where: { createdAt: { gte: since } } }),
    ]);
    usedToday = all;
    if (mine >= Number(process.env.FORTUNE_PER_IP ?? 6)) {
      return NextResponse.json(
        { error: "오늘은 여기까지 볼 수 있어요. 내일 다시 찾아와 주세요.", chart: view },
        { status: 429 },
      );
    }
    if (all >= Number(process.env.FORTUNE_DAILY_CAP ?? 3000)) {
      return NextResponse.json(
        { error: "오늘 준비한 풀이가 모두 나갔어요. 내일 다시 찾아와 주세요.", chart: view },
        { status: 429 },
      );
    }
  } catch (error) {
    dbOk = false;
    console.error("[fortune] cache unavailable", error);
  }

  // 풀이는 쓰는 대로 흘려보낸다: 글 조각들 → 구분 문자 → 마지막 결과(JSON 한 줄).
  // 화면은 글이 오는 대로 보여주고, 마지막 결과에서 공유 주소(shareId)나 오류를 읽는다.
  const model = pickModel(usedToday);
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(text));
      const finish = (result: Record<string, unknown>) => {
        send(TRAILER_MARK + JSON.stringify(result));
        controller.close();
      };
      try {
        const text = await streamReading(chart, model, send);
        const sections = completeSections(text);
        if (!sections) {
          console.error("[fortune] unexpected reading format");
          return finish({ error: "풀이가 끝까지 써지지 않았어요. 다시 눌러주세요. (format)", code: "format" });
        }
        let shareId: string | null = null;
        if (dbOk) {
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
          const saved = await prisma.fortuneReading
            .upsert({
              where: { key },
              create: { key, ipHash, animal: chart.animal.key, model, sections, shareId: randomBytes(8).toString("base64url"), card },
              update: {},
              select: { shareId: true },
            })
            .catch((error: unknown) => {
              console.error("[fortune] save failed", error);
              return null;
            });
          shareId = saved?.shareId ?? null;
        }
        finish({ ok: true, shareId });
      } catch (error) {
        const code = error instanceof ReadingUnavailable ? error.code : "server";
        if (!(error instanceof ReadingUnavailable)) console.error("[fortune] reading failed", error);
        const message =
          code === "timeout"
            ? "풀이를 쓰는 데 시간이 너무 오래 걸렸어요. 다시 눌러주세요. (timeout)"
            : `풀이를 쓰는 데 문제가 생겼어요. 잠시 뒤에 다시 눌러주세요. (${code})`;
        finish({ error: message, code });
      }
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
