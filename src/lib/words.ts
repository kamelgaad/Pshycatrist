import { useSyncExternalStore } from "react";

/** What someone wrote for their psychiatrist. It stays in this browser tab until they book. */
const KEY = "words";
export const MAX_WORDS = 1000;
let words: string | undefined;
const listeners = new Set<() => void>();
function read() {
  if (words === undefined) { try { words = sessionStorage.getItem(KEY) ?? ""; } catch { words = ""; } }
  return words;
}
export function setWords(next: string) {
  words = next;
  try { if (next) sessionStorage.setItem(KEY, next); else sessionStorage.removeItem(KEY); } catch { /* Storage is off: the words last until the page reloads. */ }
  listeners.forEach((f) => f());
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const useWords = () => useSyncExternalStore(subscribe, read, () => "");
