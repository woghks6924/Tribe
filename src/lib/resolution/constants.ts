// 2027 새해 다짐 낙서 벽(/running/resolution) — 화면과 서버가 함께 쓰는 값과 검증.

// 벽 크기(px). 화면보다 넓어서 손가락으로 끌어 돌아다닌다.
export const WALL_W = 1800;
export const WALL_H = 1500;
// 붙일 수 있는 범위 — 벽 가장자리와 위쪽 네온사인 자리는 비워둔다.
export const PLACE_MIN_X = 70;
export const PLACE_MAX_X = WALL_W - 70;
export const PLACE_MIN_Y = 400;
export const PLACE_MAX_Y = WALL_H - 90;

export const NAME_MAX = 10;
export const TEXT_MAX = 60;
export const MAX_NOTES = 1500;

export const CATEGORIES = [
  { key: "move", label: "운동" },
  { key: "work", label: "일·공부" },
  { key: "people", label: "사람" },
  { key: "money", label: "돈" },
  { key: "mind", label: "마음" },
  { key: "fun", label: "놀기" },
] as const;
export type Category = (typeof CATEGORIES)[number]["key"];

export const KINDS = [
  { key: "scribble", label: "낙서" },
  { key: "postit", label: "포스트잇" },
  { key: "sticker", label: "양 스티커" },
] as const;
export type Kind = (typeof KINDS)[number]["key"];

// 펜 색(낙서) 겸 종이 색(포스트잇·스티커).
export const COLORS = [
  { key: "ink", label: "먹", pen: "#1d1a17", paper: "#fff3a6" },
  { key: "red", label: "빨강", pen: "#d6332a", paper: "#ffc2b8" },
  { key: "blue", label: "파랑", pen: "#2456c9", paper: "#bfe0ff" },
  { key: "green", label: "초록", pen: "#1f8a4c", paper: "#c9f2b5" },
  { key: "pink", label: "분홍", pen: "#e0468f", paper: "#ffc7e6" },
] as const;
export type ColorKey = (typeof COLORS)[number]["key"];

// 손글씨체 — 모두 무료 글꼴(출처는 public/fonts/resolution/LICENSES.txt).
export const FONTS = [
  { key: "kkokkoma", label: "꼬꼬마", credit: "학교안심 꼬꼬마(KERIS)" },
  { key: "minguk", label: "어린이", credit: "윤초록우산어린이 민국(초록우산 어린이재단·윤디자인그룹)" },
  { key: "halmae", label: "할매", credit: "칠곡할매 이원순체(칠곡군)" },
  { key: "thistle", label: "엉겅퀴", credit: "나눔손글씨 엉겅퀴체(네이버)" },
  { key: "night", label: "고운밤", credit: "카페24 고운밤(Cafe24)" },
  { key: "silla", label: "붓글씨", credit: "신라문화체(경주시)" },
] as const;
export type FontKey = (typeof FONTS)[number]["key"];

const has = <T extends { key: string }>(list: readonly T[], v: unknown): boolean =>
  typeof v === "string" && list.some((item) => item.key === v);

export const isCategory = (v: unknown): v is Category => has(CATEGORIES, v);
export const isKind = (v: unknown): v is Kind => has(KINDS, v);
export const isColor = (v: unknown): v is ColorKey => has(COLORS, v);
export const isFont = (v: unknown): v is FontKey => has(FONTS, v);
export const isPin = (v: unknown): v is string => typeof v === "string" && /^\d{4}$/.test(v);

export const colorOf = (key: string) => COLORS.find((c) => c.key === key) ?? COLORS[0];
export const categoryLabel = (key: string) => CATEGORIES.find((c) => c.key === key)?.label ?? "";

// 보이지 않는 제어 문자·줄바꿈을 걷어내고 양끝 공백을 정리한다.
export function cleanLine(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, " ").replace(/\s+/g, " ").trim();
}

export function clampPlace(x: unknown, y: unknown): { x: number; y: number } | null {
  if (typeof x !== "number" || typeof y !== "number" || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return {
    x: Math.round(Math.min(PLACE_MAX_X, Math.max(PLACE_MIN_X, x))),
    y: Math.round(Math.min(PLACE_MAX_Y, Math.max(PLACE_MIN_Y, y))),
  };
}

export function clampRotation(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? Math.round(Math.min(14, Math.max(-14, v))) : 0;
}

// 벽에 보이는 낙서 한 개(비밀번호 정보는 담지 않는다).
export type NoteView = {
  id: string;
  name: string;
  text: string;
  category: Category;
  kind: Kind;
  color: ColorKey;
  font: FontKey;
  x: number;
  y: number;
  rotation: number;
  cheers: number;
};

// 2027-01-01 00:00 (KST)
export const NEW_YEAR_AT = "2027-01-01T00:00:00+09:00";
