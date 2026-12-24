// 크리스마스 API 호출 공용 — 실패하면 서버가 준 한글 메시지를 그대로 돌려준다.
export async function xmasFetch<T = Record<string, unknown>>(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) return { ok: false, error: data.error ?? "잠시 후 다시 시도해주세요." };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "연결이 불안정해요. 잠시 후 다시 시도해주세요." };
  }
}
