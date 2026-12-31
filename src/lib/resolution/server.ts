import { prisma } from "@/lib/prisma";
import type { NoteView } from "@/lib/resolution/constants";

const VIEW = {
  id: true,
  name: true,
  text: true,
  category: true,
  kind: true,
  color: true,
  font: true,
  x: true,
  y: true,
  rotation: true,
  cheers: true,
} as const;

// 벽 전체 — 먼저 붙인 것이 아래에 깔리도록 오래된 순으로.
export async function getNotes(): Promise<NoteView[]> {
  const rows = await prisma.resolutionNote.findMany({ select: VIEW, orderBy: { createdAt: "asc" } }).catch(() => []);
  return rows as NoteView[];
}

export async function getNote(id: string): Promise<NoteView | null> {
  if (!/^[a-z0-9]{10,40}$/.test(id)) return null;
  const row = await prisma.resolutionNote.findUnique({ where: { id }, select: VIEW }).catch(() => null);
  return row as NoteView | null;
}
