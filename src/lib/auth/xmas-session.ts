import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "dev-only-insecure-secret-change-me",
);

// 크리스마스 트리 주인 세션. /race 세션과 같은 비밀키를 쓰므로 audience로 구분한다.
export const XMAS_SESSION_COOKIE = "xmas_session";

export type XmasSessionPayload = {
  sub: string; // XmasTree id
  name: string;
};

async function signSession(payload: XmasSessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("xmas")
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secret);
}

async function verifySession(token: string): Promise<XmasSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret, { audience: "xmas" });
    return payload as unknown as XmasSessionPayload;
  } catch {
    return null;
  }
}

export async function createXmasSession(payload: XmasSessionPayload) {
  const token = await signSession(payload);
  const cookieStore = await cookies();
  cookieStore.set(XMAS_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearXmasSession() {
  const cookieStore = await cookies();
  cookieStore.delete(XMAS_SESSION_COOKIE);
}

export async function getCurrentXmasOwner(): Promise<XmasSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(XMAS_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}
