import { NextResponse } from "next/server";
import { clearXmasSession } from "@/lib/auth/xmas-session";

export async function POST() {
  await clearXmasSession();
  return NextResponse.json({ ok: true });
}
