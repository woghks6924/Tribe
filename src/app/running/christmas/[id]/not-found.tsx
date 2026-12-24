import Link from "next/link";

export default function XmasTreeNotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-5 text-center">
      <p className="xmas-display text-6xl">No tree here</p>
      <p className="text-sm text-(--x-muted)">트리를 찾을 수 없어요. 주인이 트리를 지웠거나 주소가 잘못됐을 수 있어요.</p>
      <Link href="/running/christmas" className="xmas-label border border-(--x-line) px-4 py-3 hover:border-(--x-ink)">
        ← Crew tree
      </Link>
    </div>
  );
}
