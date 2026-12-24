import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

const FIELDS = {
  artistName: 40,
  tagline: 300,
  intro: 400,
  heroVideoUrl: 1000,
  instagramHandle: 60,
  email: 120,
  kakaoUrl: 300,
  weddingInstagramHandle: 60,
  clients: 1000,
  sportsBlurb: 400,
  weddingBlurb: 400,
  eventsBlurb: 400,
} as const;

export async function PUT(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = (await request.json()) as Record<string, unknown>;
  const data: Record<string, string> = {};
  for (const [key, max] of Object.entries(FIELDS)) {
    if (typeof body[key] === "string") data[key] = (body[key] as string).trim().slice(0, max);
  }
  if (data.artistName === "") {
    return NextResponse.json({ error: "작가 이름은 비워둘 수 없습니다." }, { status: 400 });
  }

  const settings = await prisma.folioSettings.upsert({
    where: { id: "singleton" },
    update: data,
    create: { id: "singleton", ...data },
  });
  return NextResponse.json(settings);
}
