import { cookies } from "next/headers";

// "한 사람이 한 트리에 카드 한 장" 규칙용 쿠키 — 카드를 단 트리 id 목록을 기억한다.
// 카드 쓰기에는 로그인이 없으므로 브라우저 단위의 느슨한 제한이다(다른 브라우저로는 또 달 수 있다).
const COOKIE = "xmas_written";
const MAX_IDS = 150;

async function readIds(): Promise<string[]> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value ?? "";
  return raw.split(".").filter((v) => /^[a-z0-9]{10,40}$/.test(v));
}

export async function hasWrittenTo(treeId: string): Promise<boolean> {
  return (await readIds()).includes(treeId);
}

export async function markWrittenTo(treeId: string): Promise<void> {
  const ids = await readIds();
  if (!ids.includes(treeId)) ids.push(treeId);
  const store = await cookies();
  store.set(COOKIE, ids.slice(-MAX_IDS).join("."), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}
