"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  CATEGORIES,
  COLORS,
  FONTS,
  KINDS,
  NAME_MAX,
  NEW_YEAR_AT,
  PLACE_MAX_X,
  PLACE_MAX_Y,
  PLACE_MIN_X,
  PLACE_MIN_Y,
  TEXT_MAX,
  WALL_H,
  WALL_W,
  colorOf,
  type Category,
  type ColorKey,
  type FontKey,
  type Kind,
  type NoteView,
} from "@/lib/resolution/constants";
import { blip, burst, buzz, prefersReducedMotion, withTransition } from "./effects";
import { renderWallFull, renderWallStory } from "./board-image";
import { renderResolutionStory } from "./story-image";

const BASE = "/running/resolution";
const INSTAGRAM = "https://www.instagram.com/tri.be_seoul/";
const MINE_KEY = "rs-mine";
const CHEERED_KEY = "rs-cheered";

type Draft = {
  name: string;
  text: string;
  category: Category;
  kind: Kind;
  color: ColorKey;
  font: FontKey;
  pin: string;
};

const EMPTY_DRAFT: Draft = { name: "", text: "", category: "move", kind: "sticker", color: "red", font: "kkokkoma", pin: "" };

function readIds(key: string): string[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}
function writeIds(key: string, ids: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids.slice(-200)));
  } catch {
    // 저장을 막아둔 브라우저 — 이번 방문 동안만 기억한다
  }
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// 낙서 한 장의 생김새 — 벽, 미리보기, 자세히 보기에서 같이 쓴다.
function NoteFace({ note, showCheers = true }: { note: Pick<NoteView, "name" | "text" | "category" | "kind" | "font" | "cheers">; showCheers?: boolean }) {
  const text = note.text || "여기에 다짐이 써져요";
  const by = note.name || "이름";
  return (
    <>
      {note.kind === "sticker" ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 그림 */}
          <img
            className="rs-note-art"
            src={`/resolution/sheep-${note.category}.webp`}
            alt=""
            draggable={false}
            onError={(event) => {
              event.currentTarget.style.visibility = "hidden";
            }}
          />
          <span className="rs-note-label">
            <span className={`rs-note-text rs-font-${note.font}`}>{text}</span>
            <span className="rs-note-by">{by}</span>
          </span>
        </>
      ) : (
        <>
          <span className={`rs-note-text rs-font-${note.font}`}>{text}</span>
          <span className="rs-note-by">{by}</span>
        </>
      )}
      {showCheers && note.cheers > 0 && <span className="rs-note-cheer">♥ {note.cheers}</span>}
    </>
  );
}

function noteStyle(note: Pick<NoteView, "color" | "rotation">, extra?: CSSProperties): CSSProperties {
  const color = colorOf(note.color);
  return { "--rs-pen": color.pen, "--rs-paper": color.paper, "--rs-rot": `${note.rotation}deg`, ...extra } as CSSProperties;
}

function useCountdown(): { label: string; arrived: boolean } {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  if (now === null) return { label: "", arrived: false };
  const left = new Date(NEW_YEAR_AT).getTime() - now;
  if (left <= 0) return { label: "", arrived: true };
  const total = Math.floor(left / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const days = Math.floor(total / 86400);
  const clock = `${pad(Math.floor((total % 86400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return { label: days > 0 ? `${days}일 ${clock}` : clock, arrived: false };
}

// 벽에 원래 그려져 있던 크레용 낙서들(장식).
const DOODLES: { x: number; y: number; size: number; color: string; d: string; fill?: boolean }[] = [
  { x: 160, y: 120, size: 90, color: "#ffcf3a", d: "M45 8 L55 34 L84 34 L60 52 L70 80 L45 62 L20 80 L30 52 L6 34 L35 34 Z" },
  { x: 1520, y: 110, size: 120, color: "#ff8a1f", d: "M60 30 a30 30 0 1 0 0.1 0 M60 6 v-6 M60 120 v-10 M6 60 h-6 M120 60 h-10 M22 22 l-8 -8 M98 22 l8 -8 M22 98 l-8 8 M98 98 l8 8" },
  { x: 90, y: 620, size: 110, color: "#2456c9", d: "M10 60 C10 20 50 20 55 55 C60 90 100 90 100 50 C100 20 70 20 68 45" },
  { x: 1600, y: 700, size: 90, color: "#e0468f", d: "M45 78 C0 44 10 10 30 10 C40 10 45 20 45 26 C45 20 50 10 60 10 C80 10 90 44 45 78 Z" },
  { x: 700, y: 1250, size: 130, color: "#1f8a4c", d: "M10 80 C30 10 50 110 70 40 C80 10 100 90 120 30" },
  { x: 1250, y: 1180, size: 80, color: "#ffcf3a", d: "M40 6 L48 30 L74 30 L53 46 L61 72 L40 56 L19 72 L27 46 L6 30 L32 30 Z" },
  { x: 330, y: 1120, size: 100, color: "#e4402f", d: "M50 10 a40 40 0 1 0 0.1 0 M34 42 v8 M66 42 v8 M32 64 C42 76 58 76 68 64" },
  { x: 1040, y: 420, size: 70, color: "#2456c9", d: "M6 40 L64 40 M44 18 L66 40 L44 62" },
];

export function ResolutionWall({ initialNotes, focusId }: { initialNotes: NoteView[]; focusId?: string }) {
  const [notes, setNotes] = useState<NoteView[]>(initialNotes);
  const [mode, setMode] = useState<"view" | "place">("view");
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [ghost, setGhost] = useState({ x: WALL_W / 2, y: 700, rotation: -4 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  // 이번 방문에 내가 붙인 낙서 — 날아와 붙은 뒤 다시 그어지지 않게 따로 기억한다.
  const [placed, setPlaced] = useState<string[]>([]);
  const [focus, setFocus] = useState<string | null>(focusId ?? null);
  const [mine, setMine] = useState<string[]>([]);
  const [cheered, setCheered] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("벽을 끌어서 다른 사람 다짐을 구경해 보세요");
  const [manage, setManage] = useState<{ open: boolean; pin: string; text: string; note: string }>({ open: false, pin: "", text: "", note: "" });
  const [bump, setBump] = useState(false);
  // 벽 전체 이미지(스토리용) — 만들면 미리보기로 보여주고 공유·저장한다.
  const [board, setBoard] = useState<{ blob: Blob; src: string } | null>(null);
  const [boardNote, setBoardNote] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const writeRef = useRef<HTMLDialogElement>(null);
  const detailRef = useRef<HTMLDialogElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const heartRef = useRef<HTMLCanvasElement>(null);
  const boardRef = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ dx: number; dy: number; lastX: number; lastT: number } | null>(null);

  const countdown = useCountdown();
  const selected = useMemo(() => notes.find((n) => n.id === selectedId) ?? null, [notes, selectedId]);

  const centerOn = useCallback((x: number, y: number, smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      left: x - el.clientWidth / 2,
      top: y - el.clientHeight / 2,
      behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto",
    });
  }, []);

  // 처음 들어오면 벽 가운데 위쪽(간판)부터 보여준다. 공유 주소로 왔다면 그 낙서로 간다.
  useEffect(() => {
    const target = focusId ? initialNotes.find((n) => n.id === focusId) : null;
    if (target) centerOn(target.x, target.y, false);
    else {
      const el = scrollRef.current;
      if (el) el.scrollTo({ left: (WALL_W - el.clientWidth) / 2, top: 0 });
    }
    // 이 브라우저에 남겨둔 기록(내 낙서, 응원한 낙서)을 불러온다.
    const id = window.setTimeout(() => {
      setMine(readIds(MINE_KEY));
      setCheered(readIds(CHEERED_KEY));
      if (target) setHint(`${target.name}님의 다짐이에요. 눌러서 응원해 보세요`);
    }, 0);
    return () => window.clearTimeout(id);
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 벽에 원래 있던 낙서 층은 스크롤보다 조금 느리게 따라온다.
  useEffect(() => {
    const el = scrollRef.current;
    const wall = wallRef.current;
    if (!el || !wall || prefersReducedMotion()) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        wall.style.setProperty("--rs-px", (el.scrollLeft * 0.08).toFixed(1));
        wall.style.setProperty("--rs-py", (el.scrollTop * 0.08).toFixed(1));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // 화면에 들어오는 낙서는 크레용으로 그어지듯 나타난다.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.seen = "true";
            observer.unobserve(entry.target);
          }
        }
      },
      { root: el, rootMargin: "60px" },
    );
    el.querySelectorAll<HTMLElement>('.rs-note[data-seen="false"]').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [notes]);

  // 새해가 밝으면(또는 밝은 뒤 처음 들어오면) 폭죽을 한 번 터뜨린다.
  useEffect(() => {
    if (!countdown.arrived || !dustRef.current) return;
    try {
      if (window.sessionStorage.getItem("rs-fireworks")) return;
      window.sessionStorage.setItem("rs-fireworks", "1");
    } catch {
      // 기록 못 해도 터뜨린다
    }
    const canvas = dustRef.current;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    [0, 350, 700, 1100].forEach((delay, i) =>
      window.setTimeout(() => burst(canvas, w * (0.2 + 0.2 * i), h * (0.25 + (i % 2) * 0.12), "fireworks"), delay),
    );
    buzz([40, 60, 40, 60, 120]);
  }, [countdown.arrived]);

  const toScreen = (x: number, y: number) => {
    const el = scrollRef.current;
    const root = rootRef.current;
    if (!el || !root) return { x: 0, y: 0 };
    return { x: x - el.scrollLeft, y: y - el.scrollTop };
  };

  function openWrite() {
    buzz(10);
    blip("pick");
    setError("");
    writeRef.current?.showModal();
  }

  function startPlacing() {
    const name = draft.name.trim();
    const text = draft.text.trim();
    if (!name) return setError("이름을 적어주세요.");
    if (!text) return setError("다짐을 적어주세요.");
    if (!/^\d{4}$/.test(draft.pin)) return setError("비밀번호는 숫자 4자리로 적어주세요.");
    setError("");
    writeRef.current?.close();
    const el = scrollRef.current;
    const x = clamp((el?.scrollLeft ?? 0) + (el?.clientWidth ?? 360) / 2, PLACE_MIN_X + 100, PLACE_MAX_X - 100);
    const y = clamp((el?.scrollTop ?? 0) + (el?.clientHeight ?? 640) * 0.42, PLACE_MIN_Y + 60, PLACE_MAX_Y - 60);
    setGhost({ x, y, rotation: Math.round((Math.random() - 0.5) * 16) });
    setMode("place");
    setHint("끌어서 자리를 고르세요. 겹쳐 붙여도 돼요");
    centerOn(x, y);
  }

  function ghostDown(event: React.PointerEvent<HTMLDivElement>) {
    const wall = wallRef.current;
    if (!wall) return;
    const rect = wall.getBoundingClientRect();
    drag.current = {
      dx: event.clientX - rect.left - ghost.x,
      dy: event.clientY - rect.top - ghost.y,
      lastX: event.clientX,
      lastT: event.timeStamp,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.moving = "true";
  }
  function ghostMove(event: React.PointerEvent<HTMLDivElement>) {
    const wall = wallRef.current;
    const state = drag.current;
    if (!wall || !state) return;
    const rect = wall.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left - state.dx, PLACE_MIN_X, PLACE_MAX_X);
    const y = clamp(event.clientY - rect.top - state.dy, PLACE_MIN_Y, PLACE_MAX_Y);
    // 끄는 속도만큼 젤리처럼 기울고 늘어난다.
    const dt = Math.max(1, event.timeStamp - state.lastT);
    const velocity = ((event.clientX - state.lastX) / dt) * 16;
    state.lastX = event.clientX;
    state.lastT = event.timeStamp;
    const el = event.currentTarget;
    el.style.setProperty("--rs-vx", clamp(-velocity * 0.9, -20, 20).toFixed(1));
    el.style.setProperty("--rs-speed", clamp(Math.abs(velocity) / 26, 0, 1).toFixed(2));
    setGhost((g) => ({ ...g, x, y }));
  }
  function ghostUp(event: React.PointerEvent<HTMLDivElement>) {
    drag.current = null;
    const el = event.currentTarget;
    el.dataset.moving = "false";
    el.style.setProperty("--rs-vx", "0");
    el.style.setProperty("--rs-speed", "0");
    buzz(8);
  }

  async function stick() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/resolution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, name: draft.name.trim(), text: draft.text.trim(), ...ghost }),
      });
      const data = (await response.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!response.ok || !data.id) {
        setHint(data.error ?? "붙이지 못했어요. 잠시 후 다시 시도해 주세요.");
        return;
      }
      const note: NoteView = {
        id: data.id,
        name: draft.name.trim(),
        text: draft.text.trim(),
        category: draft.category,
        kind: draft.kind,
        color: draft.color,
        font: draft.font,
        x: Math.round(ghost.x),
        y: Math.round(ghost.y),
        rotation: ghost.rotation,
        cheers: 0,
      };
      setNotes((list) => [...list, note]);
      setFreshId(note.id);
      setPlaced((list) => [...list, note.id]);
      setMode("view");
      setDraft((d) => ({ ...EMPTY_DRAFT, name: d.name }));
      const next = [...mine, note.id];
      setMine(next);
      writeIds(MINE_KEY, next);
      setHint("착! 붙였어요. 내 낙서를 눌러 자랑해 보세요");
      // 착 붙는 순간에 맞춰 가루와 소리.
      window.setTimeout(() => {
        const at = toScreen(note.x, note.y);
        if (dustRef.current) burst(dustRef.current, at.x, at.y, "dust");
        blip("stick");
        buzz([18, 30, 40]);
      }, 430);
      window.setTimeout(() => setFreshId(null), 1200);
    } catch {
      setHint("붙이지 못했어요. 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  function openNote(note: NoteView, element: HTMLElement) {
    if (mode === "place") return;
    buzz(8);
    blip("pick");
    setManage({ open: false, pin: "", text: note.text, note: "" });
    setFocus(null);
    // 벽의 낙서가 그대로 커지며 창으로 이어진다.
    element.style.viewTransitionName = "rs-open";
    withTransition(() => {
      element.style.viewTransitionName = "";
      setSelectedId(note.id);
      detailRef.current?.showModal();
    });
  }

  function closeDetail() {
    detailRef.current?.close();
    setSelectedId(null);
  }

  async function cheer(event: React.MouseEvent<HTMLButtonElement>) {
    if (!selected || cheered.includes(selected.id)) return;
    const id = selected.id;
    const rect = event.currentTarget.getBoundingClientRect();
    if (heartRef.current) burst(heartRef.current, rect.left + rect.width / 2, rect.top, "hearts");
    blip("cheer");
    buzz([12, 20, 12]);
    setBump(true);
    window.setTimeout(() => setBump(false), 500);
    const next = [...cheered, id];
    setCheered(next);
    writeIds(CHEERED_KEY, next);
    setNotes((list) => list.map((n) => (n.id === id ? { ...n, cheers: n.cheers + 1 } : n)));
    const data = (await fetch(`/api/resolution/${id}/cheer`, { method: "POST" })
      .then((r) => r.json())
      .catch(() => null)) as { cheers?: number } | null;
    if (typeof data?.cheers === "number") {
      const cheers = data.cheers;
      setNotes((list) => list.map((n) => (n.id === id ? { ...n, cheers } : n)));
    }
  }

  async function shareStory() {
    if (!selected || busy || !rootRef.current) return;
    setBusy(true);
    try {
      const blob = await renderResolutionStory(rootRef.current, selected);
      const file = new File([blob], "tribe-2027-resolution.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setManage((m) => ({ ...m, note: "이미지를 저장했어요. 스토리에 올려보세요." }));
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setManage((m) => ({ ...m, note: "이미지를 만들지 못했어요." }));
      }
    } finally {
      setBusy(false);
    }
  }

  async function shareLink() {
    if (!selected) return;
    const url = `${window.location.origin}${BASE}?n=${selected.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "2027 새해 다짐 낙서 벽", text: `${selected.name}의 2027 다짐: ${selected.text}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setManage((m) => ({ ...m, note: "링크를 복사했어요." }));
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setManage((m) => ({ ...m, note: "링크를 복사하지 못했어요." }));
      }
    }
  }

  async function saveEdit() {
    if (!selected || busy) return;
    setBusy(true);
    const id = selected.id;
    const response = await fetch(`/api/resolution/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: manage.pin, text: manage.text }),
    }).catch(() => null);
    const data = (await response?.json().catch(() => ({}))) as { text?: string; error?: string } | undefined;
    setBusy(false);
    if (!response?.ok || !data?.text) {
      setManage((m) => ({ ...m, note: data?.error ?? "고치지 못했어요." }));
      return;
    }
    const text = data.text;
    setNotes((list) => list.map((n) => (n.id === id ? { ...n, text } : n)));
    setManage((m) => ({ ...m, open: false, pin: "", note: "고쳤어요." }));
  }

  async function removeNote() {
    if (!selected || busy) return;
    setBusy(true);
    const id = selected.id;
    const response = await fetch(`/api/resolution/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: manage.pin }),
    }).catch(() => null);
    const data = (await response?.json().catch(() => ({}))) as { error?: string } | undefined;
    setBusy(false);
    if (!response?.ok) {
      setManage((m) => ({ ...m, note: data?.error ?? "지우지 못했어요." }));
      return;
    }
    closeDetail();
    setNotes((list) => list.filter((n) => n.id !== id));
    const next = mine.filter((v) => v !== id);
    setMine(next);
    writeIds(MINE_KEY, next);
    setHint("낙서를 지웠어요");
  }

  function saveBlob(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // 벽 전체를 스토리용 이미지 한 장으로 만든다.
  async function openBoard() {
    buzz(10);
    blip("pick");
    setBoardNote("벽을 한 장으로 그리는 중…");
    boardRef.current?.showModal();
    try {
      const blob = await renderWallStory(notes);
      setBoard((prev) => {
        if (prev) URL.revokeObjectURL(prev.src);
        return { blob, src: URL.createObjectURL(blob) };
      });
      setBoardNote("");
    } catch {
      setBoardNote("이미지를 만들지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  }

  async function shareBoard() {
    if (!board) return;
    const file = new File([board.blob], "tribe-2027-resolution-wall.png", { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        saveBlob(board.blob, file.name);
        setBoardNote("이미지를 저장했어요. 스토리에 올려보세요.");
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) setBoardNote("공유하지 못했어요.");
    }
  }

  async function saveFullBoard() {
    if (busy) return;
    setBusy(true);
    setBoardNote("큰 이미지를 그리는 중…");
    try {
      saveBlob(await renderWallFull(notes), "tribe-2027-resolution-wall-full.png");
      setBoardNote("벽 전체 이미지를 저장했어요.");
    } catch {
      setBoardNote("큰 이미지를 만들지 못했어요.");
    } finally {
      setBusy(false);
    }
  }

  function findMine() {
    const target = [...notes].reverse().find((n) => mine.includes(n.id));
    if (!target) return;
    setFocus(target.id);
    centerOn(target.x, target.y);
    buzz(10);
  }

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setError("");
  };
  const preview = { ...draft, cheers: 0, rotation: -3 };
  const hasMine = notes.some((n) => mine.includes(n.id));

  return (
    <div className="rs-root" ref={rootRef}>
      {/* 손그림 느낌을 내는 필터들 — 선이 떨리는 효과(boil)와 날아올 때의 잔상(motion blur) */}
      <svg className="rs-defs" aria-hidden="true">
        <defs>
          <filter id="rs-boil" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="1" result="noise">
              <animate attributeName="seed" values="1;4;7;2;9" dur="0.7s" calcMode="discrete" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
          </filter>
          <filter id="rs-rough" x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" />
          </filter>
          <filter id="rs-mb1" x="-30%" y="-10%" width="160%" height="120%">
            <feGaussianBlur stdDeviation="5 0" />
          </filter>
          <filter id="rs-mb2" x="-40%" y="-10%" width="180%" height="120%">
            <feGaussianBlur stdDeviation="11 1" />
          </filter>
          <filter id="rs-mb3" x="-60%" y="-20%" width="220%" height="140%">
            <feGaussianBlur stdDeviation="20 3" />
          </filter>
          <filter id="rs-mbv" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="0 10" />
          </filter>
        </defs>
      </svg>

      <div className="rs-scroll" ref={scrollRef}>
        <div className="rs-wall" ref={wallRef} style={{ width: WALL_W, height: WALL_H }}>
          <div className="rs-doodles" aria-hidden="true">
            {DOODLES.map((doodle, i) => (
              <svg key={i} width={doodle.size} height={doodle.size} viewBox="0 0 120 120" style={{ left: doodle.x, top: doodle.y }}>
                <path d={doodle.d} fill="none" stroke={doodle.color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ))}
          </div>

          <div className="rs-sign">
            <span className="rs-sign-kicker">2027 정미년 · 붉은 양의 해</span>
            <h1 className="rs-sign-title">새해 다짐 벽</h1>
            <p className="rs-sign-count" aria-live="off">
              {countdown.arrived ? (
                <>새해 복 많이 받으세요!</>
              ) : countdown.label ? (
                <>
                  새해까지 <b>{countdown.label}</b>
                </>
              ) : (
                <>&nbsp;</>
              )}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- 정적 그림 */}
            <img className="rs-sign-sheep" src="/resolution/sheep-hero.webp" alt="" draggable={false} />
          </div>

          {notes.map((note) => (
            <button
              key={note.id}
              type="button"
              className={`rs-note rs-note--${note.kind}`}
              style={noteStyle(note, { left: note.x, top: note.y })}
              data-seen={placed.includes(note.id) ? "true" : "false"}
              data-placed={placed.includes(note.id)}
              data-fresh={note.id === freshId}
              data-focus={note.id === focus}
              aria-label={`${note.name}의 다짐: ${note.text}`}
              onClick={(event) => openNote(note, event.currentTarget)}
            >
              <NoteFace note={note} />
            </button>
          ))}

          {mode === "place" && (
            <div
              ref={ghostRef}
              className={`rs-note rs-note--${draft.kind} rs-ghost`}
              style={noteStyle({ color: draft.color, rotation: ghost.rotation }, { left: ghost.x, top: ghost.y })}
              onPointerDown={ghostDown}
              onPointerMove={ghostMove}
              onPointerUp={ghostUp}
              onPointerCancel={ghostUp}
              role="img"
              aria-label="붙일 자리를 고르는 중인 내 낙서"
            >
              <NoteFace note={preview} showCheers={false} />
            </div>
          )}
        </div>
      </div>

      <canvas className="rs-dust" ref={dustRef} aria-hidden="true" />

      <div className="rs-top">
        <Link className="rs-pill" href="/running">
          TRI.BE RUN CLUB
        </Link>
        <div className="rs-top-right">
          <button className="rs-pill" type="button" onClick={openBoard}>
            벽 저장
          </button>
          {hasMine ? (
            <button className="rs-pill" type="button" onClick={findMine}>
              내 낙서 찾기
            </button>
          ) : (
            <span className="rs-pill">낙서 {notes.length}개</span>
          )}
        </div>
      </div>

      <div className="rs-bottom">
        {hint && (
          <p className="rs-hint" key={hint} role="status">
            {hint}
          </p>
        )}
        {mode === "view" ? (
          <button className="rs-btn rs-fab" type="button" onClick={openWrite}>
            다짐 쓰기
          </button>
        ) : (
          <div className="rs-row">
            <button className="rs-btn rs-btn--paper rs-btn--small" type="button" onClick={() => setMode("view")}>
              취소
            </button>
            <button
              className="rs-btn rs-btn--paper rs-btn--small"
              type="button"
              onClick={() => setGhost((g) => ({ ...g, rotation: Math.round((Math.random() - 0.5) * 24) }))}
            >
              기울기
            </button>
            <button className="rs-btn rs-btn--small" type="button" onClick={stick} disabled={busy}>
              {busy ? "붙이는 중…" : "여기에 붙이기"}
            </button>
          </div>
        )}
      </div>

      {/* 쓰기 창 */}
      <dialog className="rs-sheet" ref={writeRef} aria-label="새해 다짐 쓰기" onClick={(e) => e.target === e.currentTarget && writeRef.current?.close()}>
        <button className="rs-pill rs-close" type="button" onClick={() => writeRef.current?.close()}>
          닫기
        </button>
        <div className="rs-sheet-body">
          <h2>2027 나의 다짐</h2>
          <div className="rs-preview">
            <div className={`rs-note rs-note--${draft.kind}`} style={noteStyle(preview)} key={`${draft.kind}-${draft.color}-${draft.font}-${draft.category}`}>
              <NoteFace note={preview} showCheers={false} />
            </div>
          </div>
          <label className="rs-field">
            이름
            <input className="rs-input" value={draft.name} maxLength={NAME_MAX} placeholder="크루에서 부르는 이름" onChange={(e) => set("name", e.target.value)} />
          </label>
          <label className="rs-field">
            다짐 한 줄{" "}
            <small>
              {draft.text.length}/{TEXT_MAX}
            </small>
            <textarea className="rs-input" value={draft.text} maxLength={TEXT_MAX} placeholder="올해는 꼭 풀코스 완주!" onChange={(e) => set("text", e.target.value)} />
          </label>
          <div className="rs-field">
            어떤 다짐인가요
            <div className="rs-chips">
              {CATEGORIES.map((c) => (
                <button key={c.key} type="button" className="rs-chip" aria-pressed={draft.category === c.key} onClick={() => set("category", c.key)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rs-field">
            붙이는 방법
            <div className="rs-chips">
              {KINDS.map((k) => (
                <button key={k.key} type="button" className="rs-chip" aria-pressed={draft.kind === k.key} onClick={() => set("kind", k.key)}>
                  {k.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rs-field">
            글씨체
            <div className="rs-chips">
              {FONTS.map((f) => (
                <button key={f.key} type="button" className={`rs-chip rs-font-${f.key}`} aria-pressed={draft.font === f.key} onClick={() => set("font", f.key)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="rs-field">
            색
            <div className="rs-chips">
              {COLORS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className="rs-chip rs-chip--dot"
                  style={{ "--rs-dot": c.pen } as CSSProperties}
                  aria-pressed={draft.color === c.key}
                  aria-label={c.label}
                  onClick={() => set("color", c.key)}
                />
              ))}
            </div>
          </div>
          <label className="rs-field">
            비밀번호 숫자 4자리 <small>나중에 고치거나 지울 때 써요</small>
            <input
              className="rs-input"
              value={draft.pin}
              inputMode="numeric"
              maxLength={4}
              placeholder="0000"
              autoComplete="off"
              onChange={(e) => set("pin", e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
          </label>
          <p className="rs-error" aria-live="polite">
            {error}
          </p>
          <button className="rs-btn" type="button" onClick={startPlacing}>
            벽에 붙이러 가기
          </button>
          <p className="rs-credit">글꼴: {FONTS.map((f) => f.credit).join(", ")}</p>
        </div>
      </dialog>

      {/* 벽 전체 이미지 창 */}
      <dialog className="rs-sheet" ref={boardRef} aria-label="벽 전체 이미지" onClick={(e) => e.target === e.currentTarget && boardRef.current?.close()}>
        <button className="rs-pill rs-close" type="button" onClick={() => boardRef.current?.close()}>
          닫기
        </button>
        <div className="rs-sheet-body">
          <h2>벽 전체를 한 장으로</h2>
          <div className="rs-board-shot">
            {/* eslint-disable-next-line @next/next/no-img-element -- 방금 그린 이미지 */}
            {board ? <img src={board.src} alt="낙서 벽 전체를 담은 스토리용 이미지" /> : <span>…</span>}
          </div>
          <button className="rs-btn" type="button" onClick={shareBoard} disabled={!board}>
            스토리로 공유하기
          </button>
          <button className="rs-btn rs-btn--paper rs-btn--small" type="button" onClick={saveFullBoard} disabled={busy}>
            벽 전체 큰 이미지 저장
          </button>
          <p className="rs-error" aria-live="polite">
            {boardNote}
          </p>
        </div>
      </dialog>

      {/* 자세히 보기 창 */}
      <dialog className="rs-sheet" ref={detailRef} aria-label="다짐 자세히 보기" onClose={() => setSelectedId(null)} onClick={(e) => e.target === e.currentTarget && closeDetail()}>
        <canvas className="rs-dust rs-dust--fixed" ref={heartRef} aria-hidden="true" />
        <button className="rs-pill rs-close" type="button" onClick={closeDetail}>
          닫기
        </button>
        {selected && (
          <div className="rs-sheet-body">
            <div className="rs-preview">
              <div className={`rs-note rs-note--${selected.kind} rs-detail-note`} style={noteStyle({ color: selected.color, rotation: -2 })}>
                <NoteFace note={selected} showCheers={false} />
              </div>
            </div>
            <button className="rs-btn rs-cheer" type="button" onClick={cheer} disabled={cheered.includes(selected.id)} data-bump={bump}>
              {cheered.includes(selected.id) ? "응원했어요" : "응원하기"} ♥ <b>{selected.cheers}</b>
            </button>
            <div className="rs-row">
              <button className="rs-btn rs-btn--paper rs-btn--small" type="button" onClick={shareStory} disabled={busy}>
                스토리
              </button>
              <button className="rs-btn rs-btn--paper rs-btn--small" type="button" onClick={shareLink}>
                링크
              </button>
              <button className="rs-btn rs-btn--paper rs-btn--small" type="button" onClick={() => setManage((m) => ({ ...m, open: !m.open, note: "" }))}>
                고치기
              </button>
            </div>
            {manage.open && (
              <div className="rs-field">
                다짐 고치기
                <textarea className="rs-input" value={manage.text} maxLength={TEXT_MAX} onChange={(e) => setManage((m) => ({ ...m, text: e.target.value }))} />
                <input
                  className="rs-input"
                  value={manage.pin}
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="붙일 때 정한 비밀번호 4자리"
                  autoComplete="off"
                  onChange={(e) => setManage((m) => ({ ...m, pin: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
                />
                <div className="rs-row">
                  <button className="rs-btn rs-btn--small" type="button" onClick={saveEdit} disabled={busy}>
                    고치기
                  </button>
                  <button className="rs-btn rs-btn--paper rs-btn--small" type="button" onClick={removeNote} disabled={busy}>
                    벽에서 떼기
                  </button>
                </div>
              </div>
            )}
            <p className="rs-error" aria-live="polite">
              {manage.note}
            </p>
            <a className="rs-follow" href={INSTAGRAM} target="_blank" rel="noreferrer">
              같이 달리며 다짐 지킬 사람은 <b>@tri.be_seoul</b>
            </a>
          </div>
        )}
      </dialog>
    </div>
  );
}
