"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

import {
  cycleSheetSnap,
  nextSheetSnap,
  sheetHeightForSnap,
  type SheetSnap,
} from "@/lib/mobileState";
import { sx } from "@/lib/sx";

export interface MapBottomSheetProps {
  title: string;
  subtitle?: string;
  badge?: string;
  snap: SheetSnap;
  onSnapChange: (snap: SheetSnap) => void;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function MapBottomSheet({
  title,
  subtitle,
  badge,
  snap,
  onSnapChange,
  headerActions,
  children,
}: MapBottomSheetProps) {
  const dragStartY = useRef<number | null>(null);
  const heightCss = sheetHeightForSnap(snap);

  return (
    <section
      aria-label={title}
      data-sheet-snap={snap}
      style={{
        position: "relative",
        height: heightCss,
        minHeight: "92px",
        transition: "height 0.28s var(--ease-spring)",
        borderRadius: "22px 22px 0 0",
        background: "var(--surface-card)",
        border: "1px solid var(--border-strong)",
        borderBottom: "none",
        boxShadow: "0 -10px 32px rgba(17,19,21,0.14)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Drag / Tap Handle */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Alt çekmece yüksekliğini değiştir"
        onPointerDown={(e) => {
          dragStartY.current = e.clientY;
        }}
        onPointerUp={(e) => {
          if (dragStartY.current == null) return;
          const delta = e.clientY - dragStartY.current;
          dragStartY.current = null;
          if (Math.abs(delta) < 8) {
            onSnapChange(cycleSheetSnap(snap));
          } else {
            onSnapChange(nextSheetSnap(snap, delta));
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSnapChange(cycleSheetSnap(snap));
          }
        }}
        style={sx(
          "flex:none;padding:9px 16px 8px;cursor:grab;user-select:none;border-bottom:1px solid var(--border-subtle);background:var(--surface-card)",
        )}
      >
        <div
          style={sx(
            "width:38px;height:4px;border-radius:999px;background:var(--border-input);margin:0 auto 8px",
          )}
        />
        <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px")}>
          <div style={sx("min-width:0;flex:1")}>
            <div style={sx("display:flex;align-items:center;gap:6px;flex-wrap:wrap")}>
              <span style={sx("font-size:14.5px;font-weight:800;color:var(--text-heading)")}>
                {title}
              </span>
              {badge && (
                <span
                  style={sx(
                    "font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--color-primary-soft);color:var(--color-primary)",
                  )}
                >
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <div
                style={sx(
                  "font-size:12px;color:var(--text-muted);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis",
                )}
              >
                {subtitle}
              </div>
            )}
          </div>
          {headerActions && <div style={sx("flex:none;display:flex;gap:6px")}>{headerActions}</div>}
        </div>
      </div>

      {/* Scrollable Body */}
      <div style={sx("flex:1;min-height:0;overflow-y:auto;padding:12px 14px 18px")}>
        {children}
      </div>
    </section>
  );
}
