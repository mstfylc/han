// HAN — Pure, deterministic mobile PWA & bottom-sheet state helpers.
// Safe to import in Node/unit tests and SSR without requiring window/document.

export type MobilePlatform = "ios" | "android" | "desktop";
export type SheetSnap = "peek" | "half" | "full";

export interface PlatformInfo {
  platform: MobilePlatform;
  standalone: boolean;
}

export function detectMobilePlatform(
  userAgent = "",
  standalone = false,
): PlatformInfo {
  const ua = String(userAgent || "").toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isAndroid = !isIos && /android/.test(ua);
  const platform: MobilePlatform = isIos ? "ios" : isAndroid ? "android" : "desktop";
  return { platform, standalone: Boolean(standalone) };
}

export interface WalkStopRef {
  id: string;
  name: string;
}

export interface WalkProgress {
  total: number;
  doneCount: number;
  pct: number;
  nextStop: WalkStopRef | null;
  finished: boolean;
}

export function computeWalkProgress(
  items: WalkStopRef[] = [],
  doneIds: string[] = [],
): WalkProgress {
  const safeItems = Array.isArray(items) ? items : [];
  const total = safeItems.length;
  if (total === 0) {
    return { total: 0, doneCount: 0, pct: 0, nextStop: null, finished: false };
  }
  const doneSet = new Set(Array.isArray(doneIds) ? doneIds : []);
  let doneCount = 0;
  let nextStop: WalkStopRef | null = null;
  for (const item of safeItems) {
    const done = doneSet.has(item.id) || doneSet.has(item.name);
    if (done) {
      doneCount += 1;
    } else if (!nextStop) {
      nextStop = item;
    }
  }
  const pct = Math.min(100, Math.round((doneCount / total) * 100));
  return {
    total,
    doneCount,
    pct,
    nextStop,
    finished: doneCount >= total,
  };
}

export function toggleDoneStop(doneIds: string[] = [], stopId: string): string[] {
  const safe = Array.isArray(doneIds) ? doneIds : [];
  if (!stopId) return safe.slice();
  return safe.includes(stopId)
    ? safe.filter((x) => x !== stopId)
    : [...safe, stopId];
}

export function nextSheetSnap(current: SheetSnap, deltaY: number): SheetSnap {
  if (deltaY < -36) {
    return current === "peek" ? "half" : "full";
  }
  if (deltaY > 36) {
    return current === "full" ? "half" : "peek";
  }
  return current;
}

export function cycleSheetSnap(current: SheetSnap): SheetSnap {
  if (current === "peek") return "half";
  if (current === "half") return "full";
  return "peek";
}

export function sheetHeightForSnap(snap: SheetSnap): string {
  if (snap === "peek") return "92px";
  if (snap === "full") return "76dvh";
  return "46dvh";
}
