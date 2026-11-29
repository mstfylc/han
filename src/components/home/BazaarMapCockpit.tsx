"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import type { Map3DPoi } from "@/components/Map3D";
import * as AD from "@/data/han-admin";
import * as D from "@/data/han-data";
import * as SC from "@/data/han-scale";
import type { Lang } from "@/data/types";
import { Button, Icon } from "@/ds";
import { BAZAAR_LIFE_VENUES } from "@/lib/ecosystem";
import { loc, num, tonePair, tx } from "@/lib/i18n";
import { href } from "@/lib/routes";
import { sx } from "@/lib/sx";

const Map3D = dynamic(() => import("@/components/Map3D"), {
  ssr: false,
  loading: () => (
    <div style={{ width: "100%", height: "420px", background: "var(--surface-muted)" }} />
  ),
});

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface BazaarMapCockpitProps {
  lang: Lang;
  liveOpen: boolean;
  liveSub: string;
}

type LayerFilter = "all" | "lokanta" | "otel" | "gizli" | "kargo";
type RightTab = "compass" | "events" | "evening";

export function BazaarMapCockpit({ lang, liveOpen, liveSub }: BazaarMapCockpitProps) {
  const router = useRouter();
  const [layerFilter, setLayerFilter] = useState<LayerFilter>("all");
  const [rightTab, setRightTab] = useState<RightTab>("compass");
  const [focusPlaceId, setFocusPlaceId] = useState<string>("santral");

  const filterChips: { id: LayerFilter; label: string }[] = [
    { id: "all", label: pk({ tr: "Tüm Çarşı", en: "All Bazaar", ru: "Весь базар", ar: "كل السوق" }, lang) },
    { id: "lokanta", label: pk({ tr: "Lokanta & Kahve", en: "Diner & Cafe", ru: "Еда и кофе", ar: "طعام وقهوة" }, lang) },
    { id: "otel", label: pk({ tr: "Konaklama", en: "Hotels", ru: "Отели", ar: "فنادق" }, lang) },
    { id: "gizli", label: pk({ tr: "Tarihi Avlular", en: "Courtyards", ru: "Дворы", ar: "أفنية" }, lang) },
    { id: "kargo", label: pk({ tr: "Kargo & WC", en: "Cargo & WC", ru: "Карго и WC", ar: "شحن ومرافق" }, lang) },
  ];

  const cockpitPois = useMemo<Map3DPoi[]>(() => {
    const base = SC.SERVICE_POIS.map((p) => ({
      id: p.id,
      kind: p.kind,
      lat: p.lat,
      lng: p.lng,
      title: tx(p.title, lang),
      sub: tx(p.sub, lang),
    }));
    const venues = BAZAAR_LIFE_VENUES.map((v) => ({
      id: v.id,
      kind: v.kind,
      lat: v.lat,
      lng: v.lng,
      title: v.name,
      sub: v.area,
    }));
    const all = [...base, ...venues];
    if (layerFilter === "all") return all.slice(0, 10);
    if (layerFilter === "lokanta") return all.filter((x) => x.kind === "diner" || x.kind === "cafe" || x.kind === "mola");
    if (layerFilter === "otel") return all.filter((x) => x.kind === "hotel");
    if (layerFilter === "kargo") return all.filter((x) => x.kind === "kargo" || x.kind === "cargo" || x.kind === "wc");
    return all.filter((x) => x.kind === "mola" || x.kind === "cafe");
  }, [layerFilter, lang]);

  const featuredPlaces = useMemo(() => {
    const ids = layerFilter === "gizli"
      ? ["buyukyeni", "kurkcu", "zincirli", "valide"]
      : ["santral", "sark", "buyukyeni", "kurkcu", "kalcilar", "dogubank"];
    return ids
      .map((id) => SC.PLACES.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [layerFilter]);

  const upcomingEvents = useMemo(
    () => AD.mergeContent(D.EVENTS || [], "events").slice(0, 4),
    [],
  );

  const eveningSpots = useMemo(
    () => BAZAAR_LIFE_VENUES.filter((v) => v.kind === "cafe" || v.kind === "hotel" || v.kind === "parking"),
    [],
  );

  const tone = liveOpen ? "success" : "danger";

  return (
    <section
      aria-label={pk({ tr: "Canlı Çarşı Harita Kokpiti", en: "Live Bazaar Map Cockpit" }, lang)}
      style={sx(
        "margin-top:24px;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);overflow:hidden",
      )}
    >
      {/* Cockpit Top Bar */}
      <div
        style={sx(
          "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:16px 20px;border-bottom:1px solid var(--border-default)",
        )}
      >
        <div>
          <div style={sx("display:flex;align-items:center;gap:8px;flex-wrap:wrap")}>
            <span
              style={sx(
                "display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;font-size:11.5px;font-weight:800;background:" +
                  tonePair(tone).bg +
                  ";color:" +
                  tonePair(tone).fg,
              )}
            >
              <span style={sx("width:7px;height:7px;border-radius:999px;background:var(--color-" + tone + ")")} />
              {liveOpen
                ? pk({ tr: "Çarşı Şu An Açık", en: "Bazaar Open Now" }, lang)
                : pk({ tr: "Çarşı Kapalı", en: "Bazaar Closed" }, lang)}
            </span>
            <span style={sx("font-size:12.5px;color:var(--text-muted)")}>{liveSub}</span>
          </div>
          <h2 className="han-display" style={sx("font-size:clamp(20px, 2.4vw, 26px);font-weight:700;color:var(--text-heading);margin:6px 0 0")}>
            {pk(
              {
                tr: "Tarihi Yarımada Canlı Çarşı Kokpiti",
                en: "Historic Peninsula Live Bazaar Cockpit",
                ru: "Живая карта базара",
                ar: "لوحة السوق الحية",
              },
              lang,
            )}
          </h2>
        </div>

        <div style={sx("display:flex;gap:6px;flex-wrap:wrap")}>
          {filterChips.map((chip) => {
            const on = layerFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setLayerFilter(chip.id)}
                style={sx(
                  "height:32px;padding:0 12px;border-radius:999px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;border:1px solid " +
                    (on
                      ? "var(--color-primary);background:var(--color-primary);color:#fff"
                      : "var(--border-strong);background:var(--surface-muted);color:var(--text-body)"),
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-panel Cockpit Grid */}
      <div
        style={sx(
          "display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));align-items:stretch",
        )}
      >
        {/* Left: Live 3D/2D Map */}
        <div style={sx("position:relative;min-height:420px;background:var(--surface-muted);border-inline-end:1px solid var(--border-default)")}>
          <Map3D
            places={SC.PLACES}
            pois={cockpitPois}
            focusPlaceId={focusPlaceId}
            lang={lang}
            height="420px"
            fallbackIframeSrc={"/han-map.html?lang=" + lang}
            onSelectPlace={(id) => {
              setFocusPlaceId(id);
            }}
          />
          <button
            type="button"
            onClick={() => router.push(href.map())}
            style={sx(
              "position:absolute;inset-inline-end:14px;bottom:14px;z-index:12;height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--border-strong);background:var(--surface-glass);backdrop-filter:blur(12px);color:var(--text-heading);font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;box-shadow:var(--shadow-float)",
            )}
          >
            {pk({ tr: "Tam Ekran Harita & İSPARK ↗", en: "Full Map & İSPARK ↗" }, lang)}
          </button>
        </div>

        {/* Right: Synced 3-Tab Panel */}
        <div style={sx("display:flex;flex-direction:column;min-width:0;background:var(--surface-card)")}>
          <div
            role="tablist"
            style={sx("display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid var(--border-default);background:var(--surface-muted)")}
          >
            {(
              [
                ["compass", pk({ tr: "Han Pusulası", en: "Han Compass" }, lang)],
                ["events", pk({ tr: "Etkinlikler", en: "Events" }, lang)],
                ["evening", pk({ tr: "18:00 Sonrası", en: "After 18:00" }, lang)],
              ] as const
            ).map(([id, label]) => {
              const on = rightTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setRightTab(id)}
                  style={sx(
                    "height:44px;border:0;border-bottom:2.5px solid " +
                      (on ? "var(--color-accent)" : "transparent") +
                      ";background:" +
                      (on ? "var(--surface-card)" : "transparent") +
                      ";color:" +
                      (on ? "var(--text-heading)" : "var(--text-muted)") +
                      ";font-family:inherit;font-size:13px;font-weight:" +
                      (on ? "800" : "600") +
                      ";cursor:pointer",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div style={sx("flex:1;padding:14px 16px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;max-height:376px")}>
            {rightTab === "compass" &&
              featuredPlaces.map((pl) => {
                const stats = SC.placeStats(pl.id);
                const selected = focusPlaceId === pl.id;
                return (
                  <div
                    key={pl.id}
                    style={sx(
                      "display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;border-radius:12px;border:1px solid " +
                        (selected ? "var(--color-primary)" : "var(--border-default)") +
                        ";background:" +
                        (selected ? "var(--color-primary-soft)" : "var(--surface-muted)"),
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setFocusPlaceId(pl.id)}
                      style={sx("flex:1;min-width:0;border:0;background:transparent;padding:0;text-align:start;cursor:pointer;font-family:inherit")}
                    >
                      <div style={sx("font-size:14px;font-weight:800;color:var(--text-heading)")}>
                        {pl.id === "santral" ? "★ " : ""}
                        {pl.name}
                      </div>
                      <div style={sx("font-size:12px;color:var(--text-muted);margin-top:2px")}>
                        {num(pl.units, lang)} {pk({ tr: "birim", en: "units" }, lang)} · {stats?.records || 0}{" "}
                        {pk({ tr: "kayıt", en: "records" }, lang)}
                      </div>
                    </button>
                    <Button
                      size="sm"
                      color={selected ? "accent" : "primary"}
                      variant={selected ? "solid" : "outline"}
                      iconStart="floor-layer"
                      onClick={() => router.push(href.place(pl.id))}
                    >
                      {pk({ tr: "Kat Planı", en: "Floors" }, lang)}
                    </Button>
                  </div>
                );
              })}

            {rightTab === "events" &&
              upcomingEvents.map((ev) => (
                <button
                  key={String(ev.id)}
                  type="button"
                  onClick={() => router.push(href.events())}
                  style={sx(
                    "display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:12px;border:1px solid var(--border-default);background:var(--surface-muted);text-align:start;cursor:pointer;font-family:inherit",
                  )}
                >
                  <span style={sx("flex:none;width:44px;height:44px;border-radius:10px;background:var(--color-primary);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center")}>
                    <span style={sx("font-size:16px;font-weight:800;line-height:1")}>{String(ev.day)}</span>
                    <span style={sx("font-size:10px;font-weight:700;opacity:.85")}>{loc(ev, "month", lang) || String(ev.monthTr || "")}</span>
                  </span>
                  <span style={sx("flex:1;min-width:0")}>
                    <span style={sx("display:block;font-size:13.5px;font-weight:800;color:var(--text-heading)")}>{tx(ev, lang)}</span>
                    <span style={sx("display:block;font-size:12px;color:var(--text-muted);margin-top:2px")}>{String(ev.time || "")}</span>
                  </span>
                </button>
              ))}

            {rightTab === "evening" &&
              eveningSpots.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => router.push("/yasam")}
                  style={sx(
                    "display:flex;align-items:flex-start;gap:10px;padding:11px 13px;border-radius:12px;border:1px solid var(--border-default);background:var(--surface-muted);text-align:start;cursor:pointer;font-family:inherit",
                  )}
                >
                  <span style={sx("flex:none;width:30px;height:30px;border-radius:9px;background:var(--color-accent-soft);color:var(--color-accent);display:inline-flex;align-items:center;justify-content:center")}>
                    <Icon name={sp.kind === "hotel" ? "building" : sp.kind === "parking" ? "pin" : "heart"} size={15} />
                  </span>
                  <span style={sx("flex:1;min-width:0")}>
                    <span style={sx("display:block;font-size:13.5px;font-weight:800;color:var(--text-heading)")}>{sp.name}</span>
                    <span style={sx("display:block;font-size:12px;color:var(--text-muted);margin-top:2px")}>
                      {sp.hours} · {sp.walkMinsToSantral} {pk({ tr: "dk yürüyüş", en: "min walk" }, lang)}
                    </span>
                  </span>
                </button>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
