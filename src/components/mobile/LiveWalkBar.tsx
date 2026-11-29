"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import type { Lang } from "@/data/types";
import { Icon } from "@/ds";
import { computeWalkProgress, toggleDoneStop } from "@/lib/mobileState";
import { sx } from "@/lib/sx";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export function LiveWalkBar() {
  const { state, save, toast } = useApp();
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);

  const lang = state.lang;
  const activeTrip = useMemo(
    () => (state.trips || []).find((t) => t.id === state.tripId) || (state.trips || [])[0] || null,
    [state.trips, state.tripId],
  );

  const items = activeTrip?.items?.length ? activeTrip.items : state.buyList || [];
  const doneIds = activeTrip?.done || [];

  const progress = useMemo(() => computeWalkProgress(items, doneIds), [items, doneIds]);

  if (dismissed || progress.total === 0) return null;

  const markNextDone = () => {
    if (!progress.nextStop) {
      router.push("/plan");
      return;
    }
    const nextDone = toggleDoneStop(doneIds, progress.nextStop.id);
    if (activeTrip) {
      const updatedTrips = (state.trips || []).map((t) =>
        t.id === activeTrip.id ? { ...t, done: nextDone, phase: "yuruyus" as const } : t,
      );
      save({ trips: updatedTrips });
    } else {
      const newTrip = {
        id: "walk_" + Date.now(),
        name: pk({ tr: "Bugünkü Çarşı Rotam", en: "Today's Bazaar Walk" }, lang),
        day: "today",
        start: 10,
        hours: 3,
        intent: (state.mode === "toptan" ? "is" : "gez") as "is" | "gez",
        carry: "el",
        items: items.map((it) => ({ ...it })),
        done: nextDone,
        phase: "yuruyus" as const,
      };
      save({ trips: [newTrip, ...(state.trips || [])], tripId: newTrip.id });
    }
    toast(
      pk(
        {
          tr: `${progress.nextStop.name} tamamlandı (${progress.doneCount + 1}/${progress.total})`,
          en: `${progress.nextStop.name} marked done`,
        },
        lang,
      ),
    );
  };

  return (
    <div
      role="region"
      aria-label={pk({ tr: "Canlı yürüyüş çubuğu", en: "Live walk progress" }, lang)}
      data-live-walk-bar="1"
      style={sx(
        "position:fixed;left:10px;right:10px;bottom:calc(64px + env(safe-area-inset-bottom, 0px));z-index:44;border-radius:14px;background:var(--surface-glass);backdrop-filter:blur(16px);WebkitBackdropFilter:blur(16px);border:1px solid var(--border-strong);box-shadow:var(--shadow-float);overflow:hidden",
      )}
    >
      {/* Progress hairline */}
      <div style={sx("height:3px;width:100%;background:var(--border-subtle)")}>
        <div
          style={sx(
            `height:100%;width:${progress.pct}%;background:var(--color-accent);transition:width 0.3s var(--ease-spring)`,
          )}
        />
      </div>

      <div style={sx("display:flex;align-items:center;gap:8px;padding:8px 10px")}>
        <button
          type="button"
          onClick={() => router.push("/plan")}
          style={sx(
            "flex:1;min-width:0;display:flex;align-items:center;gap:8px;border:none;background:transparent;padding:0;text-align:start;cursor:pointer;font-family:inherit",
          )}
        >
          <span
            style={sx(
              "flex:none;width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:var(--color-primary-soft);color:var(--color-primary)",
            )}
          >
            <Icon name={progress.finished ? "check-circle" : "walk"} size={15} />
          </span>
          <span style={sx("min-width:0;flex:1")}>
            <span style={sx("display:block;font-size:10.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--color-primary)")}>
              {progress.finished
                ? pk({ tr: `Rota Tamamlandı (${progress.total}/${progress.total})`, en: "Route Finished" }, lang)
                : pk({ tr: `Sıradaki Durak · ${progress.doneCount}/${progress.total}`, en: `Next Stop · ${progress.doneCount}/${progress.total}` }, lang)}
            </span>
            <span
              style={sx(
                "display:block;font-size:13px;font-weight:700;color:var(--text-heading);white-space:nowrap;overflow:hidden;text-overflow:ellipsis",
              )}
            >
              {progress.nextStop
                ? progress.nextStop.name
                : pk({ tr: "Tüm duraklar ziyaret edildi", en: "All stops visited" }, lang)}
            </span>
          </span>
        </button>

        {!progress.finished && (
          <button
            type="button"
            onClick={markNextDone}
            style={sx(
              "flex:none;height:30px;padding:0 11px;border-radius:999px;border:none;background:var(--color-accent);color:#fff;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap",
            )}
          >
            ✓ {pk({ tr: "Bitti", en: "Done" }, lang)}
          </button>
        )}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={pk({ tr: "Yürüyüş çubuğunu gizle", en: "Dismiss walk bar" }, lang)}
          style={sx(
            "flex:none;width:26px;height:26px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--surface-muted);color:var(--text-muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer",
          )}
        >
          <Icon name="cross-circle" size={14} />
        </button>
      </div>
    </div>
  );
}
