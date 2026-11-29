/**
 * Unit tests for src/lib/mobileState.ts
 * Run: npx tsx scripts/test-mobile-state.ts
 */
import assert from "node:assert/strict";
import {
  computeWalkProgress,
  cycleSheetSnap,
  detectMobilePlatform,
  nextSheetSnap,
  sheetHeightForSnap,
  toggleDoneStop,
} from "../src/lib/mobileState";

// Platform detection
assert.deepEqual(
  detectMobilePlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", true),
  { platform: "ios", standalone: true },
);
assert.deepEqual(
  detectMobilePlatform("Mozilla/5.0 (Linux; Android 14; Pixel 8)", false),
  { platform: "android", standalone: false },
);
assert.deepEqual(
  detectMobilePlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)", false),
  { platform: "desktop", standalone: false },
);

// Walk progress & toggleDoneStop
const stops = [
  { id: "s1", name: "Roza Bijuteri" },
  { id: "s2", name: "Zenta Elektronik" },
  { id: "s3", name: "Demir Poşet" },
];
const p0 = computeWalkProgress(stops, []);
assert.equal(p0.total, 3);
assert.equal(p0.doneCount, 0);
assert.equal(p0.pct, 0);
assert.equal(p0.nextStop?.id, "s1");
assert.equal(p0.finished, false);

const done1 = toggleDoneStop([], "s1");
assert.deepEqual(done1, ["s1"]);
const p1 = computeWalkProgress(stops, done1);
assert.equal(p1.doneCount, 1);
assert.equal(p1.pct, 33);
assert.equal(p1.nextStop?.id, "s2");

const doneUn = toggleDoneStop(done1, "s1");
assert.deepEqual(doneUn, []);

const pAll = computeWalkProgress(stops, ["s1", "s2", "s3"]);
assert.equal(pAll.finished, true);
assert.equal(pAll.pct, 100);
assert.equal(pAll.nextStop, null);

// Bottom sheet snap math
assert.equal(nextSheetSnap("peek", -60), "half");
assert.equal(nextSheetSnap("half", -60), "full");
assert.equal(nextSheetSnap("full", 60), "half");
assert.equal(nextSheetSnap("half", 60), "peek");
assert.equal(nextSheetSnap("half", 10), "half");
assert.equal(cycleSheetSnap("peek"), "half");
assert.equal(cycleSheetSnap("half"), "full");
assert.equal(cycleSheetSnap("full"), "peek");
assert.equal(sheetHeightForSnap("peek"), "92px");
assert.equal(sheetHeightForSnap("half"), "46dvh");
assert.equal(sheetHeightForSnap("full"), "76dvh");

console.log("✔ mobileState tests passed (all assertions green).");
