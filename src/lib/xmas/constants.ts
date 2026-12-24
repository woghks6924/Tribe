// TRI.BE-MAS 2026 — 일정과 꾸미기 옵션. 서버/클라이언트가 함께 쓴다.

// 카드 본문이 열리는 시각. 로컬 확인용으로만 XMAS_REVEAL_AT 환경변수로 바꿀 수 있다(서버 전용).
export const XMAS_REVEAL_AT_DEFAULT = "2026-12-25T00:00:00+09:00";
// 이 시각부터는 페이지가 닫히고 크론이 데이터를 지운다 (12/31까지 보관).
export const XMAS_CLOSE_AT = "2027-01-01T00:00:00+09:00";

export type XmasPhase = "before" | "open" | "closed";

export const TREE_STYLES = [
  { value: "pine", label: "PINE" },
  { value: "snow", label: "SNOW" },
  { value: "noir", label: "NOIR" },
  { value: "berry", label: "BERRY" },
] as const;

export const TOPPERS = [
  { value: "star", label: "별" },
  { value: "heart", label: "하트" },
  { value: "bolt", label: "번개" },
  { value: "flake", label: "눈꽃" },
] as const;

export const LIGHTS = [
  { value: "warm", label: "WARM" },
  { value: "multi", label: "MULTI" },
  { value: "ice", label: "ICE" },
  { value: "neon", label: "NEON" },
] as const;

export const ORNAMENTS = [
  { value: "ball-red", label: "레드 볼" },
  { value: "ball-gold", label: "골드 볼" },
  { value: "ball-teal", label: "틸 볼" },
  { value: "star", label: "별" },
  { value: "shoe", label: "러닝화" },
  { value: "medal", label: "메달" },
  { value: "sock", label: "양말" },
  { value: "candy", label: "지팡이 사탕" },
  { value: "bell", label: "종" },
  { value: "heart", label: "하트" },
  { value: "flake", label: "눈꽃" },
  { value: "gift", label: "선물" },
] as const;

export type TreeStyle = (typeof TREE_STYLES)[number]["value"];
export type Topper = (typeof TOPPERS)[number]["value"];
export type Lights = (typeof LIGHTS)[number]["value"];
export type OrnamentKind = (typeof ORNAMENTS)[number]["value"];

export type TreeLook = { style: TreeStyle; topper: Topper; lights: Lights };

export const NAME_MIN = 2;
export const NAME_MAX = 8;
export const GREETING_MAX = 40;
export const AUTHOR_MAX = 12;
export const CARD_BODY_MAX = 300;

const has = <T extends { value: string }>(list: readonly T[], v: unknown): v is T["value"] =>
  typeof v === "string" && list.some((o) => o.value === v);

export const isTreeStyle = (v: unknown): v is TreeStyle => has(TREE_STYLES, v);
export const isTopper = (v: unknown): v is Topper => has(TOPPERS, v);
export const isLights = (v: unknown): v is Lights => has(LIGHTS, v);
export const isOrnament = (v: unknown): v is OrnamentKind => has(ORNAMENTS, v);
export const isPin = (v: unknown): v is string => typeof v === "string" && /^\d{4}$/.test(v);

// 보이지 않는 제어 문자·줄바꿈을 걷어내고 양끝 공백을 정리한다.
export function cleanLine(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, " ").replace(/\s+/g, " ").trim();
}

export function cleanBody(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
