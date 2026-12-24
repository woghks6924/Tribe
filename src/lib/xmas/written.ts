import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

// 이 브라우저로 단 카드를 기억하는 쿠키. 두 가지에 쓴다.
//  - "한 사람이 한 트리에 카드 한 장" 규칙
//  - 자기가 단 카드를 비밀번호 없이 지우기
// 카드 쓰기에는 로그인이 없으므로 브라우저 단위의 느슨한 장치다(다른 앱·브라우저에서는 통하지 않는다).
// 항목은 "트리id-카드id" (예전 형식은 "트리id"만).
const COOKIE = "xmas_written";
const MAX_ENTRIES = 60;
const ENTRY = /^[a-z0-9]{10,40}(-[a-z0-9]{10,40})?$/;

type Entry = { treeId: string; cardId: string | null };

async function readEntries(): Promise<Entry[]> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value ?? "";
  return raw
    .split(".")
    .filter((v) => ENTRY.test(v))
    .map((v) => {
      const [treeId, cardId] = v.split("-");
      return { treeId, cardId: cardId ?? null };
    });
}

async function writeEntries(entries: Entry[]): Promise<void> {
  const store = await cookies();
  const value = entries
    .slice(-MAX_ENTRIES)
    .map((e) => (e.cardId ? `${e.treeId}-${e.cardId}` : e.treeId))
    .join(".");
  store.set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function hasWrittenTo(treeId: string): Promise<boolean> {
  const entry = (await readEntries()).find((e) => e.treeId === treeId);
  if (!entry) return false;
  if (!entry.cardId) return true;
  // 그 카드가 이미 지워졌다면(다른 기기에서 비밀번호로 지웠거나 주인이 뗌) 다시 달 수 있다.
  return (await prisma.xmasCard.count({ where: { id: entry.cardId } })) > 0;
}

// 이 브라우저로 단 카드 id들
export async function getMyCardIds(): Promise<Set<string>> {
  const ids = (await readEntries()).map((e) => e.cardId).filter((v): v is string => v !== null);
  return new Set(ids);
}

export async function markWritten(treeId: string, cardId: string): Promise<void> {
  const entries = (await readEntries()).filter((e) => e.treeId !== treeId);
  entries.push({ treeId, cardId });
  await writeEntries(entries);
}

// 카드를 지우면 그 트리에 다시 한 장 달 수 있게 기록을 지운다.
export async function forgetCard(cardId: string): Promise<void> {
  const entries = await readEntries();
  const next = entries.filter((e) => e.cardId !== cardId);
  if (next.length !== entries.length) await writeEntries(next);
}
