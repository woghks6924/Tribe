import type { Metadata } from "next";
import { ResolutionWall } from "@/components/resolution/wall";
import { getNote, getNotes } from "@/lib/resolution/server";

export const dynamic = "force-dynamic";

const TITLE = "2027 새해 다짐 낙서 벽 | TRI.BE RUN CLUB";
const DESCRIPTION = "정미년 새해 다짐을 벽에 낙서하고 스티커로 붙여 보세요.";

type Search = Promise<{ n?: string | string[] }>;

const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// 공유 주소(?n=낙서)로 들어오면 그 사람의 다짐이 미리보기에 뜬다.
export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const id = pick((await searchParams).n);
  const note = id ? await getNote(id) : null;
  const image = `/resolution/sheep-${note?.category ?? "hero"}.webp`;
  if (!note) return { title: TITLE, description: DESCRIPTION, openGraph: { title: TITLE, description: DESCRIPTION, images: [image] } };
  const title = `${note.name}의 2027 다짐 — 새해 다짐 낙서 벽`;
  return { title, description: note.text, openGraph: { title, description: note.text, images: [image] } };
}

export default async function ResolutionPage({ searchParams }: { searchParams: Search }) {
  const [notes, params] = await Promise.all([getNotes(), searchParams]);
  const focusId = pick(params.n);
  return <ResolutionWall initialNotes={notes} focusId={focusId && notes.some((n) => n.id === focusId) ? focusId : undefined} />;
}
