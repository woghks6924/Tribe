"use client";

import { useSyncExternalStore } from "react";

// 이 브라우저로 들른 트리를 기억해 첫 화면에서 다시 찾아가기 쉽게 한다(브라우저에만 저장).
const KEY = "xmas-recent-trees";
const MAX = 8;
const EVENT = "xmas-recent-change";

export type RecentTree = { id: string; name: string };

function read(): RecentTree[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (v): v is RecentTree => typeof v === "object" && v !== null && typeof (v as RecentTree).id === "string" && typeof (v as RecentTree).name === "string",
    );
  } catch {
    return [];
  }
}

export function rememberTree(tree: RecentTree) {
  try {
    const next = [tree, ...read().filter((t) => t.id !== tree.id)].slice(0, MAX);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // 저장이 막힌 브라우저에서는 기억하지 않는다.
  }
}

export function forgetTree(id: string) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(read().filter((t) => t.id !== id)));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // 무시
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

// useSyncExternalStore는 같은 값이면 같은 참조를 돌려줘야 하므로 문자열로 구독하고 밖에서 푼다.
const getSnapshot = () => {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};
const getServerSnapshot = () => "[]";

export function useRecentTrees(): RecentTree[] {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RecentTree[]).filter((t) => typeof t?.id === "string" && typeof t?.name === "string") : [];
  } catch {
    return [];
  }
}
