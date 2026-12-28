// 2027 신년운세 — 사주 계산과 풀이 근거 만들기.
// 만세력(절기 기준 연·월주, 일주, 시주)은 lunar-typescript가 계산하고,
// 여기서는 그 8글자에서 오행·십신·합충·월별 기운을 뽑아 "풀이 근거"를 쉬운 말로 만든다.
// AI는 이 근거를 문장으로 옮기기만 한다(계산을 다시 하지 않는다).
// 성별을 받지 않으므로 대운은 다루지 않는다.

import { Lunar, Solar } from "lunar-typescript";

export type Element = "wood" | "fire" | "earth" | "metal" | "water";
export type TenGodGroup = "peer" | "output" | "wealth" | "officer" | "resource";
export type Strength = "weak" | "balanced" | "strong";

export type FortuneInput = {
  name: string;
  calendar: "solar" | "lunar";
  leap: boolean; // 음력 윤달
  year: number;
  month: number;
  day: number;
  hour: number | null; // null = 태어난 시간 모름
  minute: number;
};

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
const STEM_KO = "갑을병정무기경신임계";
const BRANCH_KO = "자축인묘진사오미신유술해";
const STEM_ELEMENT: Element[] = ["wood", "wood", "fire", "fire", "earth", "earth", "metal", "metal", "water", "water"];
const BRANCH_ELEMENT: Element[] = [
  "water", "earth", "wood", "wood", "earth", "fire", "fire", "earth", "metal", "metal", "earth", "water",
];
// 지지의 본기(가장 센 지장간) — 지지의 십신을 볼 때 쓴다.
const BRANCH_MAIN_STEM = "癸己甲乙戊丙丁己庚辛戊壬";

export const ELEMENTS: Element[] = ["wood", "fire", "earth", "metal", "water"];
export const ELEMENT_KO: Record<Element, string> = { wood: "나무", fire: "불", earth: "흙", metal: "쇠", water: "물" };
export const ELEMENT_COLOR_KO: Record<Element, string> = {
  wood: "푸른",
  fire: "붉은",
  earth: "노란",
  metal: "흰",
  water: "검은",
};

const ANIMAL_KEYS = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "sheep", "monkey", "rooster", "dog", "pig"];
const ANIMAL_KO = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];

// 받침에 따라 와/과를 고른다.
function withWa(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return `${word}${code >= 0 && code % 28 !== 0 ? "과" : "와"}`;
}

// 천을귀인 — 태어난 날의 천간에 따라 나를 돕는 띠(지지)가 정해진다.
const NOBLE: Record<string, string> = {
  甲: "丑未", 戊: "丑未", 庚: "丑未", 乙: "子申", 己: "子申", 丙: "亥酉", 丁: "亥酉", 辛: "寅午", 壬: "卯巳", 癸: "卯巳",
};
const zodiac = (branch: string) => `${ANIMAL_KO[BRANCHES.indexOf(branch)]}띠`;

const DAY_MASTER_IMAGE = [
  "큰 나무", "풀과 꽃", "태양", "촛불과 등불", "큰 산", "논밭의 흙", "바위와 무쇠", "보석과 칼날", "바다와 큰 강", "비와 이슬",
];

const GROUP_PLAIN: Record<TenGodGroup, string> = {
  peer: "나와 같은 기운(자신감·동료·경쟁)",
  output: "만들어 내고 표현하는 기운(재주·결과물)",
  wealth: "재물과 현실의 기운(돈·기회·성과)",
  officer: "조직과 책임의 기운(직장·명예·압박)",
  resource: "나를 채워 주는 기운(배움·문서·도와주는 사람)",
};
const GROUP_SHORT: Record<TenGodGroup, string> = {
  peer: "자신감·동료",
  output: "표현·결과물",
  wealth: "재물·기회",
  officer: "책임·명예",
  resource: "배움·문서",
};

// 2027년 = 丁未(정미)년. 월은 절기 기준이라 양력 달과 며칠 어긋나지만, 풀이에서는 "N월 무렵"으로 쓴다.
export const YEAR_STEM = "丁";
export const YEAR_BRANCH = "未";
const MONTHS_2027: { month: number; gz: string }[] = [
  { month: 2, gz: "壬寅" }, { month: 3, gz: "癸卯" }, { month: 4, gz: "甲辰" }, { month: 5, gz: "乙巳" },
  { month: 6, gz: "丙午" }, { month: 7, gz: "丁未" }, { month: 8, gz: "戊申" }, { month: 9, gz: "己酉" },
  { month: 10, gz: "庚戌" }, { month: 11, gz: "辛亥" }, { month: 12, gz: "壬子" },
];

const generates = (a: Element, b: Element) => ELEMENTS[(ELEMENTS.indexOf(a) + 1) % 5] === b; // a가 b를 낳는다
const controls = (a: Element, b: Element) => ELEMENTS[(ELEMENTS.indexOf(a) + 2) % 5] === b; // a가 b를 누른다

function groupOf(dayElement: Element, other: Element): TenGodGroup {
  if (dayElement === other) return "peer";
  if (generates(dayElement, other)) return "output";
  if (controls(dayElement, other)) return "wealth";
  if (controls(other, dayElement)) return "officer";
  return "resource";
}

const stemElement = (s: string) => STEM_ELEMENT[STEMS.indexOf(s)];
const branchElement = (b: string) => BRANCH_ELEMENT[BRANCHES.indexOf(b)];

// 지지끼리의 관계. 좋은 쪽(합)과 껄끄러운 쪽(충·형·해)만 본다.
type BranchRelation = "same" | "six" | "three" | "clash" | "punish" | "harm" | null;
const SIX = ["子丑", "寅亥", "卯戌", "辰酉", "巳申", "午未"];
const THREE = ["申子辰", "亥卯未", "寅午戌", "巳酉丑"];
const CLASH = ["子午", "丑未", "寅申", "卯酉", "辰戌", "巳亥"];
const HARM = ["子未", "丑午", "寅巳", "卯辰", "申亥", "酉戌"];
const PUNISH = ["寅巳", "巳申", "寅申", "丑戌", "戌未", "丑未", "子卯"];
const hasPair = (list: string[], a: string, b: string) => list.some((p) => p.includes(a) && p.includes(b) && a !== b);

function branchRelation(a: string, b: string): BranchRelation {
  if (a === b) return "same";
  if (hasPair(CLASH, a, b)) return "clash";
  if (hasPair(SIX, a, b)) return "six";
  if (hasPair(THREE, a, b)) return "three";
  if (hasPair(HARM, a, b)) return "harm";
  if (hasPair(PUNISH, a, b)) return "punish";
  return null;
}

export type Pillar = { stem: string; branch: string; ko: string } | null;

export type FortuneChart = {
  name: string;
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar };
  hourKnown: boolean;
  dayMaster: { stem: string; ko: string; element: Element; image: string };
  elements: Record<Element, number>;
  strength: Strength;
  animal: { key: string; label: string; element: Element }; // 일주 동물(태어난 날) — 예: 붉은 토끼
  zodiac: string; // 띠(태어난 해) — 예: 흰 양. 일주 동물과 다를 수 있다.
  sheepLine: string; // 2027 붉은 양과의 사이
  noble: { zodiacs: string[]; yearIsNoble: boolean }; // 천을귀인 띠, 올해(양띠 해)가 귀인의 해인지
  mates: string[]; // 잘 맞는 띠(태어난 날 기준 합)
  clash: string; // 부딪히기 쉬운 띠(태어난 날 기준 충)
  goodMonths: number[];
  restMonth: number;
  facts: string[]; // AI에 넘기는 풀이 근거(쉬운 말)
};

function pillar(gz: string): Pillar {
  const stem = gz[0];
  const branch = gz[1];
  return { stem, branch, ko: STEM_KO[STEMS.indexOf(stem)] + BRANCH_KO[BRANCHES.indexOf(branch)] };
}

export function validateInput(raw: Record<string, unknown>): FortuneInput | string {
  const name = typeof raw.name === "string" ? raw.name.replace(/\s+/g, " ").trim() : "";
  if (name.length < 1 || name.length > 10) return "이름은 1~10자로 적어주세요.";
  const calendar = raw.calendar === "lunar" ? "lunar" : "solar";
  const year = Number(raw.year);
  const month = Number(raw.month);
  const day = Number(raw.day);
  if (![year, month, day].every(Number.isInteger)) return "생년월일을 확인해주세요.";
  if (year < 1930 || year > 2026) return "태어난 해는 1930~2026년 사이로 적어주세요.";
  if (month < 1 || month > 12 || day < 1 || day > 31) return "생년월일을 확인해주세요.";
  let hour: number | null = null;
  let minute = 0;
  if (raw.hour !== null && raw.hour !== undefined && raw.hour !== "") {
    hour = Number(raw.hour);
    minute = Number(raw.minute ?? 0);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) return "태어난 시간을 확인해주세요.";
    if (!Number.isInteger(minute) || minute < 0 || minute > 59) return "태어난 시간을 확인해주세요.";
  }
  return { name, calendar, leap: raw.leap === true, year, month, day, hour, minute };
}

// 입력을 양력 날짜로 바꾼다. 없는 날짜(2월 30일, 없는 윤달 등)면 null.
function toSolar(input: FortuneInput): Solar | null {
  const h = input.hour ?? 12;
  const mi = input.hour === null ? 0 : input.minute;
  try {
    if (input.calendar === "lunar") {
      const lunar = Lunar.fromYmdHms(input.year, input.leap ? -input.month : input.month, input.day, h, mi, 0);
      return lunar.getSolar();
    }
    const solar = Solar.fromYmdHms(input.year, input.month, input.day, h, mi, 0);
    // 라이브러리가 넘치는 날짜를 다음 달로 넘겨버리지 않았는지 확인한다.
    if (solar.getYear() !== input.year || solar.getMonth() !== input.month || solar.getDay() !== input.day) return null;
    if (new Date(Date.UTC(input.year, input.month - 1, input.day)).getUTCDate() !== input.day) return null;
    return solar;
  } catch {
    return null;
  }
}

const POSITION_PLAIN = {
  year: "집안과 바깥 환경의 자리",
  month: "일터와 조직의 자리",
  day: "나와 가장 가까운 사람의 자리",
  hour: "앞날과 결과물의 자리",
} as const;

function relationPlain(rel: BranchRelation): string | null {
  switch (rel) {
    case "same": return "같은 기운이 겹쳐 그 영역의 일이 커진다";
    case "six": return "손을 맞잡는 사이라 그 영역이 순조롭다";
    case "three": return "한편이 되어 힘을 모으는 사이라 그 영역에서 도움이 생긴다";
    case "clash": return "정면으로 부딪히는 사이라 그 영역에 변화와 이동이 생기기 쉽다";
    case "punish": return "서로 긁는 사이라 그 영역에서 조율할 일이 생긴다";
    case "harm": return "껄끄러운 사이라 그 영역에서 신경 쓰이는 일이 생긴다";
    default: return null;
  }
}

export function buildChart(input: FortuneInput): FortuneChart | null {
  const solar = toSolar(input);
  if (!solar) return null;
  const ec = solar.getLunar().getEightChar();
  const hourKnown = input.hour !== null;
  const pillars = {
    year: pillar(ec.getYear()),
    month: pillar(ec.getMonth()),
    day: pillar(ec.getDay()),
    hour: hourKnown ? pillar(ec.getTime()) : null,
  };
  const dayStem = pillars.day!.stem;
  const dayElement = stemElement(dayStem);

  // 오행 개수(천간+지지)
  const elements: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  const all = [pillars.year, pillars.month, pillars.day, pillars.hour].filter((p): p is NonNullable<Pillar> => !!p);
  for (const p of all) {
    elements[stemElement(p.stem)] += 1;
    elements[branchElement(p.branch)] += 1;
  }

  // 신강·신약(간이): 나를 돕는 글자(같은 기운 + 나를 낳는 기운)의 비중. 태어난 달은 2.5배로 본다.
  let support = 0;
  let total = 0;
  const weigh = (el: Element, w: number) => {
    total += w;
    const g = groupOf(dayElement, el);
    if (g === "peer" || g === "resource") support += w;
  };
  weigh(stemElement(pillars.year!.stem), 1);
  weigh(branchElement(pillars.year!.branch), 1);
  weigh(stemElement(pillars.month!.stem), 1);
  weigh(branchElement(pillars.month!.branch), 2.5);
  weigh(branchElement(pillars.day!.branch), 1.5);
  if (pillars.hour) {
    weigh(stemElement(pillars.hour.stem), 1);
    weigh(branchElement(pillars.hour.branch), 1);
  }
  const ratio = support / total;
  const strength: Strength = ratio >= 0.5 ? "strong" : ratio <= 0.34 ? "weak" : "balanced";

  // 사주 안에서 가장 많은 기운 묶음
  const groupCount: Record<TenGodGroup, number> = { peer: 0, output: 0, wealth: 0, officer: 0, resource: 0 };
  for (const p of all) {
    if (p !== pillars.day) groupCount[groupOf(dayElement, stemElement(p.stem))] += 1;
    groupCount[groupOf(dayElement, branchElement(p.branch))] += 1;
  }
  const groups = Object.keys(groupCount) as TenGodGroup[];
  const topGroup = groups.reduce((a, b) => (groupCount[b] > groupCount[a] ? b : a));
  const missing = groups.filter((g) => groupCount[g] === 0);

  // 일주 동물
  const dayBranchIdx = BRANCHES.indexOf(pillars.day!.branch);
  const animal = {
    key: `${dayElement}-${ANIMAL_KEYS[dayBranchIdx]}`,
    label: `${ELEMENT_COLOR_KO[dayElement]} ${ANIMAL_KO[dayBranchIdx]}`,
    element: dayElement,
  };

  // 띠 — 태어난 해(입춘 기준)의 동물
  const zodiacLabel = `${ELEMENT_COLOR_KO[stemElement(pillars.year!.stem)]} ${ANIMAL_KO[BRANCHES.indexOf(pillars.year!.branch)]}`;

  // 2027년(丁未)의 기운
  const yearStemGroup = groupOf(dayElement, stemElement(YEAR_STEM));
  const yearBranchGroup = groupOf(dayElement, stemElement(BRANCH_MAIN_STEM[BRANCHES.indexOf(YEAR_BRANCH)]));
  const yearRelations: string[] = [];
  (["year", "month", "day", "hour"] as const).forEach((pos) => {
    const p = pillars[pos];
    if (!p) return;
    const plain = relationPlain(branchRelation(p.branch, YEAR_BRANCH));
    if (plain) yearRelations.push(`${POSITION_PLAIN[pos]}: 올해 기운과 ${plain}.`);
  });

  // 월별 점수 — 약한 사주는 채워 주는 달이, 센 사주는 쓰고 벌이는 달이 좋다.
  const weightBy: Record<Strength, Record<TenGodGroup, number>> = {
    weak: { resource: 2, peer: 1.5, output: 0, wealth: -0.5, officer: -1.5 },
    strong: { output: 2, wealth: 1.5, officer: 1, peer: -1, resource: -1 },
    balanced: { output: 1, wealth: 1, resource: 0.5, peer: 0, officer: 0 },
  };
  const months = MONTHS_2027.map(({ month, gz }) => {
    const sg = groupOf(dayElement, stemElement(gz[0]));
    const bg = groupOf(dayElement, stemElement(BRANCH_MAIN_STEM[BRANCHES.indexOf(gz[1])]));
    let score = weightBy[strength][sg] + weightBy[strength][bg];
    const withDay = branchRelation(pillars.day!.branch, gz[1]);
    const withMonth = branchRelation(pillars.month!.branch, gz[1]);
    if (withDay === "six" || withDay === "three") score += 1;
    if (withDay === "clash") score -= 1.5;
    if (withMonth === "clash") score -= 1;
    if (withMonth === "six" || withMonth === "three") score += 0.5;
    const notes: string[] = [];
    if (withDay === "clash") notes.push("가까운 관계나 생활에 변화");
    if (withMonth === "clash") notes.push("일터에 변화나 이동");
    if (withDay === "six" || withDay === "three") notes.push("가까운 사람과 순조로움");
    return { month, sg, bg, score, notes };
  });
  const ranked = [...months].sort((a, b) => b.score - a.score || a.month - b.month);
  const goodMonths = ranked.slice(0, 2).map((m) => m.month).sort((a, b) => a - b);
  const restMonth = ranked[ranked.length - 1].month;
  const bestOf = (g: TenGodGroup) => months.filter((m) => m.sg === g || m.bg === g).map((m) => m.month);

  // 붉은 양(2027)과의 사이 — 일주 기준
  const dayRel = branchRelation(pillars.day!.branch, YEAR_BRANCH);
  const relWord: Record<string, string> = {
    same: "닮은꼴 친구",
    six: "손을 맞잡은 단짝",
    three: "죽이 잘 맞는 한편",
    clash: "티격태격 라이벌",
    punish: "가끔 부딪히는 사이",
    harm: "서먹하지만 배울 게 있는 사이",
    none: "적당한 거리의 이웃",
  };
  const giftWord: Record<TenGodGroup, string> = {
    peer: "올해는 양이 옆에서 같이 뛰어 주는 해",
    output: "올해는 양 앞에서 내 재주를 펼치는 해",
    wealth: "올해는 양이 기회를 물고 오는 해",
    officer: "올해는 양이 숙제를 내 주는 해",
    resource: "올해는 양이 등을 밀어 주는 해",
  };
  const sheepLine = `${withWa(animal.label)} 붉은 양은 ${relWord[dayRel ?? "none"]}, ${giftWord[yearStemGroup]}`;

  // 귀인 띠, 잘 맞는 띠, 부딪히기 쉬운 띠
  const dayBranch = pillars.day!.branch;
  const nobleBranches = NOBLE[dayStem].split("");
  const noble = { zodiacs: nobleBranches.map(zodiac), yearIsNoble: nobleBranches.includes(YEAR_BRANCH) };
  const mates = BRANCHES.split("")
    .filter((b) => hasPair(SIX, dayBranch, b) || hasPair(THREE, dayBranch, b))
    .map(zodiac);
  const clash = zodiac(BRANCHES.split("").find((b) => hasPair(CLASH, dayBranch, b))!);

  // 태어난 계절·때
  const mb = pillars.month!.branch;
  const season = "寅卯辰".includes(mb) ? "봄" : "巳午未".includes(mb) ? "여름" : "申酉戌".includes(mb) ? "가을" : "겨울";
  const h = input.hour;
  const timeOfDay =
    h === null ? null : h >= 5 && h < 9 ? "아침" : h >= 9 && h < 17 ? "낮" : h >= 17 && h < 21 ? "저녁" : "밤";

  const ko = (p: Pillar) => (p ? `${p.stem}${p.branch}(${p.ko})` : "모름");
  const strengthPlain: Record<Strength, string> = {
    weak: "나를 돕는 기운이 적어 내 힘이 약한 편. 할 일과 바깥 요구에 비해 쉽게 지치므로, 채워 주는 사람·배움·휴식이 있을 때 일이 풀린다.",
    balanced: "내 힘과 바깥 기운이 비교적 균형 잡힌 편. 무리하지 않으면 꾸준히 간다.",
    strong: "나를 돕는 기운이 많아 내 힘이 센 편. 에너지를 쓸 곳(일·표현·목표)이 있어야 답답하지 않다.",
  };

  const facts: string[] = [
    `이름: ${input.name}`,
    `사주 여덟 글자: 태어난 해 ${ko(pillars.year)} / 달 ${ko(pillars.month)} / 날 ${ko(pillars.day)} / 시 ${ko(pillars.hour)}`,
    hourKnown ? "" : "태어난 시간을 몰라 시의 기운은 빼고 풀이한다. '앞날과 결과물의 자리'는 언급하지 않는다.",
    `나를 뜻하는 글자: ${dayStem}(${STEM_KO[STEMS.indexOf(dayStem)]}) — ${ELEMENT_KO[dayElement]}의 기운, ${DAY_MASTER_IMAGE[STEMS.indexOf(dayStem)]} 같은 사람. ${season}${timeOfDay ? ` ${timeOfDay}` : ""}에 태어났다.`,
    `일주 동물 캐릭터(태어난 날 기준): ${animal.label}. 띠(태어난 해 기준)는 ${zodiacLabel}. 풀이에서 부르는 동물은 일주 동물이다.`,
    `오행 개수: ${ELEMENTS.map((e) => `${ELEMENT_KO[e]} ${elements[e]}`).join(", ")}`,
    `내 힘의 세기: ${strengthPlain[strength]}`,
    `사주에서 가장 많은 기운: ${GROUP_PLAIN[topGroup]} — ${groupCount[topGroup]}개`,
    missing.length ? `사주에 없는 기운: ${missing.map((g) => GROUP_PLAIN[g]).join(" / ")} — 그 영역은 의식적으로 챙겨야 한다.` : "",
    `2027년은 丁未(정미)년, 붉은 양의 해. 하늘에서는 ${GROUP_PLAIN[yearStemGroup]}이 들어오고, 땅에서는 ${GROUP_PLAIN[yearBranchGroup]}이 들어온다.`,
    yearRelations.length
      ? `올해 기운이 내 사주와 만나는 지점: ${yearRelations.join(" ")}`
      : "올해 기운은 내 사주와 크게 부딪히거나 묶이는 곳이 없어, 큰 사건보다 꾸준한 흐름의 해다.",
    `월별 기운(양력, 절기 기준이라 '무렵'으로 쓸 것): ${months
      .map((m) => `${m.month}월=${GROUP_SHORT[m.sg]}+${GROUP_SHORT[m.bg]}${m.notes.length ? `(${m.notes.join(", ")})` : ""}`)
      .join(" / ")}`,
    `코드가 고른 달 — 좋은 달: ${goodMonths.join("월, ")}월 / 쉬어 갈 달: ${restMonth}월. 이 선택을 바꾸지 말 것.`,
    `주제별로 기운이 드는 달 — 일·결과물: ${bestOf("output").join(", ") || "뚜렷한 달 없음"}월 / 재물: ${bestOf("wealth").join(", ") || "뚜렷한 달 없음"}월 / 직장·명예: ${bestOf("officer").join(", ") || "뚜렷한 달 없음"}월 / 배움·문서(계약·이사·결혼 준비): ${bestOf("resource").join(", ") || "뚜렷한 달 없음"}월 / 사람·동료: ${bestOf("peer").join(", ") || "뚜렷한 달 없음"}월`,
    `2027 붉은 양과의 사이: ${sheepLine}`,
    `나의 귀인(나를 돕는 사람의 띠): ${noble.zodiacs.join(", ")}.${noble.yearIsNoble ? " 2027년이 바로 귀인의 띠(양띠) 해라, 도움 주는 사람을 만나기 쉬운 해다." : ""} 잘 맞는 띠: ${mates.join(", ")}. 부딪히기 쉬운 띠: ${clash}. 사람·관계 이야기를 할 때 이 띠를 한두 번 자연스럽게 언급할 것(단정하지 말고 "~띠인 사람과 잘 맞는 편" 수준으로).`,
  ].filter(Boolean);

  return {
    name: input.name,
    pillars,
    hourKnown,
    dayMaster: {
      stem: dayStem,
      ko: STEM_KO[STEMS.indexOf(dayStem)],
      element: dayElement,
      image: DAY_MASTER_IMAGE[STEMS.indexOf(dayStem)],
    },
    elements,
    strength,
    animal,
    zodiac: zodiacLabel,
    sheepLine,
    noble,
    mates,
    clash,
    goodMonths,
    restMonth,
    facts,
  };
}

// 화면에 내려보내는 값 — 풀이 근거(facts)는 서버에만 둔다.
export type ChartView = Omit<FortuneChart, "facts">;
export function toView(chart: FortuneChart): ChartView {
  const { facts: _facts, ...view } = chart;
  void _facts;
  return view;
}
