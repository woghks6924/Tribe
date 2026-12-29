// 2027 신년운세 — AI 풀이 생성. 계산된 근거(facts)만 넘기고, 모델은 문장으로 옮기기만 한다.

import { createHash } from "node:crypto";
import type { Element, FortuneChart, FortuneInput } from "./saju";
import { SECTION_TITLES } from "./sections";

// 공유 주소에 보여줄 카드(저장되는 값). 생년월일시와 여덟 글자는 담지 않는다.
export type ShareCard = {
  name: string;
  animal: { key: string; label: string; element: Element };
  oneLine: string;
  elements: Record<Element, number>;
  sheepLine: string;
  noble: string[];
  mates: string[];
  // 좋은 달·쉬어 갈 달 — 처음 버전에 저장된 카드에는 없다.
  goodMonths?: number[];
  restMonth?: number;
};

export { SECTION_TITLES, type ReadingSection } from "./sections";

const SYSTEM = `당신은 "2027 신년운세" 사이트에서 사주 풀이를 써 주는 역할입니다.
사주 계산은 이미 끝났습니다. 계산을 다시 하거나 글자를 바꾸지 말고, 주어진 "풀이 근거"만 바탕으로 씁니다. 근거에 없는 사실(직업, 가족, 연애 상태, 성별, 나이)을 지어내지 않습니다.

[말투]
- 친근한 존댓말("~예요", "~해요"). 과장된 점쟁이 말투 금지. 문장은 짧게.
- 본문에 한자를 쓰지 않습니다. 사주 전문 용어(일간, 일지, 월지, 십신, 비견, 식신, 재성, 관성, 인성, 대운, 합, 충 등)도 쓰지 않고, 근거에 적힌 쉬운 표현으로 풀어 씁니다. "정미년", "붉은 양의 해"는 써도 됩니다.
- 이름은 성을 떼고 "○○님"으로 부르되, 전체에서 두세 번만 부릅니다.
- 섹션마다 "왜 그런지(근거를 쉬운 말로) → 올해 어떻게 나타나는지 → 무엇을 해 보면 좋은지" 흐름으로 쓰되, "이렇게 해 보세요:" 같은 같은 문구를 반복하지 말고 문장에 자연스럽게 녹입니다.
- 섹션마다 시기(양력 "N월 무렵")를 한 번 이상 짚습니다. 달은 근거의 "주제별로 기운이 드는 달"과 "코드가 고른 달"에서만 고릅니다.
- 좋은 말만 하지 않습니다. 섹션의 절반 정도에는 조심할 점을 한 가지씩 넣습니다.

[금지]
- 질병·사고·죽음·금전 손실·이별·이혼·해고·합격·당첨을 단정하지 않습니다. "~하기 쉬운 시기", "점검해 보면 좋아요" 수준으로만 씁니다.
- 건강은 생활 습관(잠, 쉼, 무리하지 않기) 수준으로만 말하고 병명·장기 이름·약·검사를 쓰지 않습니다.
- 투자 종목, 매수·매도, 대출 같은 구체적인 금융 행동을 권하지 않습니다.
- 사랑·결혼은 읽는 사람이 혼자인지 상대가 있는지 모릅니다. "혼자라면/상대가 있다면"으로 가르지 말고, 누구에게나 읽히는 문장(인연의 흐름, 가까운 사람과의 관계)으로 씁니다. 성별을 가정하지 않습니다.
- 일·사업·진급은 읽는 사람이 해당하는 섹션을 골라 읽습니다. "직장인이라면" 같은 전제를 달지 않습니다.
- 이모지 금지.

[출력 형식]
아래 제목을 순서 그대로, 각각 "## 제목" 한 줄로 쓰고 그 아래에 본문을 씁니다. 다른 제목이나 머리말·맺음말은 쓰지 않습니다.
## 한 줄
(한 문장, 30자 이내. 이름을 넣지 않습니다.)
## 타고난 기질
## 2027 총운
## 일
## 재물
## 사랑
## 결혼
## 건강
## 사업
## 진급
(위 아홉 섹션은 각각 3~4문장, 한 문단)
## 월별 한눈에
(코드가 고른 좋은 달 2개와 쉬어 갈 달 1개를 포함해 다섯 달을 "- N월: 한 줄" 형식으로, 달 순서대로)
## 행운 아이템
("- 행운의 색: …", "- 행운의 숫자: …", "- 한마디: …" 세 줄. 색은 나에게 부족하거나 도움이 되는 기운의 색에서 고릅니다: 나무=푸른색, 불=붉은색, 흙=노란색, 쇠=흰색, 물=검은색·남색.)
전체 분량은 한글 1,900~2,300자입니다. 이보다 길어지면 뒤쪽 섹션이 잘리니, 마지막 "행운 아이템"까지 반드시 다 씁니다.`;

export function buildMessages(chart: FortuneChart) {
  return {
    system: SYSTEM,
    user: `[풀이 근거]\n${chart.facts.map((f) => `- ${f}`).join("\n")}\n\n위 근거로 ${chart.name}님의 2027년 신년운세를 정해진 형식대로 써 주세요.`,
  };
}

// code: 화면에 작게 보여주는 원인 표시(no-key, api-401 등) — 비밀 값은 담지 않는다.
export class ReadingUnavailable extends Error {
  constructor(public code: string) {
    super(code);
  }
}

// 기본은 Haiku. 다른 모델로 바꾸려면 환경 변수 FORTUNE_MODEL에 모델 이름을 넣는다(예: claude-sonnet-5-6).
// 그 경우 하루 FORTUNE_PRIMARY_DAILY건(기본 300)을 넘으면 그날 나머지는 Haiku로 쓴다.
const HAIKU = "claude-haiku-5-5";

export function pickModel(usedToday: number): string {
  const primary = process.env.FORTUNE_MODEL || HAIKU;
  const limit = Number(process.env.FORTUNE_PRIMARY_DAILY ?? 300);
  return usedToday >= limit ? HAIKU : primary;
}

// 키가 없는 개발 환경에서 화면을 볼 수 있게 하는 자리 채움 글.
export function devSampleText(chart: FortuneChart): string {
  return SECTION_TITLES.map((title) => {
    const body =
      title === "한 줄"
        ? "개발 환경 자리 채움 문장이에요."
        : title === "월별 한눈에" || title === "행운 아이템"
          ? "- 자리 채움 한 줄\n- 자리 채움 두 줄\n- 자리 채움 세 줄"
          : `(${chart.name}) ANTHROPIC_API_KEY가 없어 개발 환경용 자리 채움 글을 보여주고 있어요. 실제 풀이는 키를 넣으면 나와요.`;
    return `## ${title}\n${body}`;
  }).join("\n\n");
}

// 풀이를 쓰게 하고, 글이 쌓이는 대로 onProgress로 지금까지의 전체 글을 넘긴다. 다 쓴 전체 글을 돌려준다.
// 길이 제한(max_tokens)에 걸려 중간에 끊기면 "length" 오류로 알린다 — 끊긴 글을 완성본으로 저장하지 않기 위해서다.
export async function streamReading(
  chart: FortuneChart,
  model: string,
  onProgress: (textSoFar: string) => void,
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      const sample = devSampleText(chart);
      onProgress(sample);
      return sample;
    }
    throw new ReadingUnavailable("no-key");
  }
  const { system, user } = buildMessages(chart);
  let res: Response;
  try {
    // ANTHROPIC_BASE_URL: 기본 주소 대신 다른 주소(게이트웨이, 로컬 시험용)를 쓸 때만 넣는다.
    res = await fetch(`${process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com"}/v1/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      // 한글은 글자당 토큰이 많이 든다(2,300자면 6,000토큰 안팎). 넉넉히 잡아 끝까지 쓰게 한다.
      body: JSON.stringify({ model, max_tokens: 10000, stream: true, system, messages: [{ role: "user", content: user }] }),
      signal: AbortSignal.timeout(100_000),
    });
  } catch {
    throw new ReadingUnavailable("timeout");
  }
  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    console.error("[fortune] anthropic error", res.status, detail.slice(0, 300));
    throw new ReadingUnavailable(`api-${res.status}`);
  }

  // SSE: "data: {json}" 줄마다 사건 하나. 글 조각은 content_block_delta의 text_delta로, 끝난 이유는 message_delta로 온다.
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let full = "";
  let stopReason = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      pending += decoder.decode(value, { stream: true });
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        let event: {
          type?: string;
          delta?: { type?: string; text?: string; stop_reason?: string };
          error?: { type?: string };
        };
        try {
          event = JSON.parse(payload);
        } catch {
          continue;
        }
        if (event.type === "error") {
          console.error("[fortune] anthropic stream error", event.error?.type);
          throw new ReadingUnavailable(`api-${event.error?.type ?? "stream"}`);
        }
        if (event.type === "message_delta" && event.delta?.stop_reason) stopReason = event.delta.stop_reason;
        if (event.type === "content_block_delta" && event.delta?.type === "text_delta" && event.delta.text) {
          full += event.delta.text;
          onProgress(full);
        }
      }
    }
  } catch (error) {
    if (error instanceof ReadingUnavailable) throw error;
    throw new ReadingUnavailable("timeout");
  }
  if (stopReason === "max_tokens") {
    console.error("[fortune] reading cut off by max_tokens, chars:", full.length);
    throw new ReadingUnavailable("length");
  }
  if (stopReason && stopReason !== "end_turn" && stopReason !== "stop_sequence") {
    console.error("[fortune] unexpected stop reason", stopReason);
    throw new ReadingUnavailable(`stop-${stopReason}`);
  }
  return full;
}

// 같은 입력은 같은 결과가 나오도록 입력을 해시로 바꿔 캐시 키로 쓴다. 원본 생년월일시는 저장하지 않는다.
export function readingKey(input: FortuneInput): string {
  const salt = process.env.FORTUNE_SALT || process.env.CRON_SECRET || "tribe-fortune-2027";
  const raw = [
    input.name, input.calendar, input.leap ? 1 : 0, input.year, input.month, input.day,
    input.hour ?? "x", input.hour === null ? 0 : input.minute,
  ].join("|");
  return createHash("sha256").update(`${salt}|v1|${raw}`).digest("hex");
}

export function hashIp(ip: string): string {
  const salt = process.env.FORTUNE_SALT || process.env.CRON_SECRET || "tribe-fortune-2027";
  return createHash("sha256").update(`${salt}|ip|${ip}`).digest("hex").slice(0, 32);
}
