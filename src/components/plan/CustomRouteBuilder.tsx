"use client";

import { useMemo, useState } from "react";

import * as D from "@/data/han-data";
import * as SC from "@/data/han-scale";
import type { Lang } from "@/data/types";
import { Button } from "@/ds";
import { BAZAAR_LIFE_VENUES } from "@/lib/ecosystem";
import { sx } from "@/lib/sx";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export type PickerSource = "stores" | "places" | "venues";

export interface CustomRouteBuilderProps {
  lang: Lang;
  onAddStop: (label: string, dwellMinutes: number) => void;
}

const DWELL_OPTIONS = [15, 25, 40, 60] as const;

export function CustomRouteBuilder({ lang, onAddStop }: CustomRouteBuilderProps) {
  const [source, setSource] = useState<PickerSource>("stores");
  const [dwell, setDwell] = useState<number>(25);

  const candidates = useMemo(() => {
    if (source === "stores") {
      return D.STORES.slice(0, 8).map((s) => ({
        id: String(s.id),
        name: String(s.name),
        sub: String(s.han || "Tahtakale"),
      }));
    }
    if (source === "places") {
      return SC.PLACES.slice(0, 8).map((p) => ({
        id: p.id,
        name: p.name,
        sub: `${p.units} ${pk({ tr: "birim", en: "units" }, lang)}`,
      }));
    }
    return BAZAAR_LIFE_VENUES.map((v) => ({
      id: v.id,
      name: v.name,
      sub: v.area,
    }));
  }, [source, lang]);

  return (
    <div style={sx("margin-top:12px;padding-top:12px;border-top:1px solid var(--border-default);display:grid;gap:10px")}>
      <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap")}>
        <span style={sx("font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted)")}>
          {pk({ tr: "Özel Durak Seçici", en: "Quick Stop Picker" }, lang)}
        </span>
        <div style={sx("display:flex;gap:4px")}>
          {DWELL_OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setDwell(m)}
              style={sx(
                "height:24px;padding:0 8px;border-radius:6px;font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;border:1px solid " +
                  (dwell === m ? "var(--color-primary);background:var(--color-primary);color:#fff" : "var(--border-strong);background:var(--surface-card);color:var(--text-muted)"),
              )}
            >
              {m} dk
            </button>
          ))}
        </div>
      </div>

      <div style={sx("display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:3px;border-radius:9px;background:var(--surface-muted);border:1px solid var(--border-default)")}>
        {(
          [
            ["stores", pk({ tr: "Dükkân", en: "Shops" }, lang)],
            ["places", pk({ tr: "Han", en: "Hans" }, lang)],
            ["venues", pk({ tr: "Mola/Kargo", en: "Life" }, lang)],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSource(k)}
            style={sx(
              "height:28px;border-radius:7px;border:0;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;" +
                (source === k ? "background:var(--surface-card);color:var(--text-heading);box-shadow:var(--shadow-card)" : "background:transparent;color:var(--text-muted)"),
            )}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div style={sx("display:grid;gap:6px;max-height:210px;overflow-y:auto")}>
        {candidates.map((c) => (
          <div
            key={c.id}
            style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;border:1px solid var(--border-default);background:var(--surface-card)")}
          >
            <div style={sx("min-width:0;flex:1")}>
              <div style={sx("font-size:13px;font-weight:700;color:var(--text-heading);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                {c.name}
              </div>
              <div style={sx("font-size:11.5px;color:var(--text-muted)")}>{c.sub}</div>
            </div>
            <Button size="sm" variant="light" color="primary" onClick={() => onAddStop(c.name, dwell)}>
              + {pk({ tr: "Ekle", en: "Add" }, lang)}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
