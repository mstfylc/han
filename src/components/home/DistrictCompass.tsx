"use client";

import * as D from "@/data/han-data";
import * as L from "@/data/han-logic";
import type { Lang } from "@/data/types";
import { Button, Icon } from "@/ds";
import { F } from "@/lib/copy";
import { chevron, loc, tx } from "@/lib/i18n";
import { monoStyle } from "@/lib/shop";
import { sx } from "@/lib/sx";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface DistrictCompassProps {
  lang: Lang;
  onSelectArea: (areaId: string) => void;
  onOpenAllSearch: () => void;
}

export function DistrictCompass({ lang, onSelectArea, onOpenAllSearch }: DistrictCompassProps) {
  return (
    <section
      style={sx(
        "margin-top:32px;padding:22px;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-muted)",
      )}
    >
      <div style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap")}>
        <div>
          <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-primary)")}>
            {pk({ tr: "30 SANİYEDE NEREDE NE VAR", en: "30-SECOND DISTRICT COMPASS" }, lang)}
          </div>
          <h2 className="han-display" style={sx("font-size:clamp(22px, 2.4vw, 27px);font-weight:700;color:var(--text-heading);margin:4px 0 0")}>
            {pk({ tr: "Hangi Semtte Ne Bulunur?", en: "What Is Found in Each Quarter?" }, lang)}
          </h2>
        </div>
        <Button size="sm" color="primary" variant="outline" iconStart="magnifier" onClick={onOpenAllSearch}>
          {pk({ tr: "Tüm Çarşıda Ara", en: "Search Whole Bazaar" }, lang)}
        </Button>
      </div>

      <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(220px,100%),1fr));gap:12px;margin-top:16px")}>
        {D.AREAS.map((area) => {
          const areaName = tx(area, lang);
          const count = D.STORES.filter((s) => L.areaOf(D, s) === area.id).length;
          return (
            <button
              key={String(area.id)}
              type="button"
              className="han-card-lift"
              onClick={() => onSelectArea(String(area.id))}
              style={sx(
                "display:flex;align-items:center;gap:12px;padding:14px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);text-align:start;cursor:pointer;font-family:inherit",
              )}
            >
              <span style={sx(monoStyle(String(area.tone || "primary"), 42))}>{L.monoText(areaName)}</span>
              <span style={sx("flex:1;min-width:0")}>
                <span style={sx("display:block;font-size:14.5px;font-weight:800;color:var(--text-heading)")}>{areaName}</span>
                <span style={sx("display:block;font-size:12px;color:var(--text-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                  {loc(area, "what", lang)}
                </span>
                <span style={sx("display:block;font-size:11.5px;font-weight:700;color:var(--color-primary);margin-top:3px")}>
                  {F(lang, "shopCount", count)}
                </span>
              </span>
              <span style={sx("flex:none;color:var(--text-muted)")}>
                <Icon name={chevron(lang)} size={16} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
