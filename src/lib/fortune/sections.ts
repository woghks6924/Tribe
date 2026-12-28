// 풀이 글을 섹션으로 나누는 부분 — 서버와 화면(받는 중인 글을 바로 보여줄 때) 양쪽에서 쓴다.

export const SECTION_TITLES = [
  "한 줄",
  "타고난 기질",
  "2027 총운",
  "일",
  "재물",
  "사랑",
  "결혼",
  "건강",
  "사업",
  "진급",
  "월별 한눈에",
  "행운 아이템",
] as const;

export type ReadingSection = { title: string; body: string };

// 풀이가 한 번에 내려오지 않고 조금씩 흘러올 때, 글과 마지막 결과(JSON)를 가르는 구분 문자.
export const TRAILER_MARK = "\u001e";

// "## 제목" 줄을 기준으로 나눈다. 모델이 제목에 별표·번호·이름을 붙여도 정해진 제목으로 끝나면 받아들인다.
// 아직 다 오지 않은 글에도 쓸 수 있다(마지막 섹션은 쓰는 중인 상태로 나온다).
export function splitSections(text: string): ReadingSection[] {
  const found = new Map<string, string[]>();
  let current: string[] | null = null;
  for (const line of text.split("\n")) {
    const heading = /^\s*#{1,4}\s*(.+?)\s*$/.exec(line);
    if (heading) {
      const cleaned = heading[1].replace(/[*#:：]/g, "").replace(/^\d+[.)]\s*/, "").trim();
      // 긴 제목부터 맞춰 본다("2027 총운"이 "일"보다 먼저).
      const title = [...SECTION_TITLES]
        .sort((a, b) => b.length - a.length)
        .find((t) => cleaned === t || cleaned.endsWith(` ${t}`) || cleaned.endsWith(t));
      if (title && !found.has(title)) {
        current = [];
        found.set(title, current);
        continue;
      }
    }
    current?.push(line);
  }
  return SECTION_TITLES.filter((t) => found.has(t))
    .map((title) => ({ title, body: found.get(title)!.join("\n").trim() }))
    .filter((s) => s.body.length > 0);
}

// 다 받은 글이 쓸 만한지 — 앞의 세 섹션(한 줄·기질·총운)이 있고 대부분의 섹션이 있어야 한다.
export function completeSections(text: string): ReadingSection[] | null {
  const sections = splitSections(text);
  const titles = new Set(sections.map((s) => s.title));
  if (!SECTION_TITLES.slice(0, 3).every((t) => titles.has(t))) return null;
  if (sections.length < SECTION_TITLES.length - 2) return null;
  return sections;
}
