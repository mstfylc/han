"use client";

import { useEffect, useMemo, useState } from "react";

import * as D from "@/data/han-data";
import type { Lang, Mode } from "@/data/types";
import { Icon } from "@/ds";
import { ImageSlot } from "@/components/ImageSlot";
import { daysLeftForCampaign, getActiveCampaigns } from "@/lib/ecosystem";
import { loc, tx } from "@/lib/i18n";
import { sx } from "@/lib/sx";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface ShopShowcaseSectionProps {
  storeId: string;
  storeName: string;
  where: string;
  mainPhoto: string;
  groups: string[];
  verified: boolean;
  lang: Lang;
  mode: Mode;
}

export function ShopShowcaseSection({
  storeId,
  storeName,
  where,
  mainPhoto,
  groups,
  verified,
  lang,
  mode,
}: ShopShowcaseSectionProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const shopCampaigns = useMemo(() => {
    const all = getActiveCampaigns();
    const direct = all.filter((c) => c.store === storeId);
    return direct.map((c) => ({
      id: String(c.id),
      title: tx(c, lang),
      sub: loc(c, "sub", lang),
      daysLeft: daysLeftForCampaign(loc(c, "until", lang)),
    }));
  }, [storeId, lang]);

  const shelfSnaps = useMemo(() => {
    const fallback = [
      { src: mainPhoto, caption: pk({ tr: "Ana Vitrin & Kapı Görünümü", en: "Main Storefront" }, lang) },
      { src: "/assets/editorial-bijuteri.jpg", caption: pk({ tr: "Tezgâh & Reyon Seçkisi", en: "Bench & Display Tray" }, lang) },
      { src: "/assets/editorial-han.jpg", caption: pk({ tr: "Han İçi Kapı & Koridor Konumu", en: "Han Corridor Entrance" }, lang) },
    ];
    return fallback;
  }, [mainPhoto, lang]);

  useEffect(() => {
    if (lightboxIdx == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i == null ? null : (i + 1) % shelfSnaps.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i == null ? null : (i - 1 + shelfSnaps.length) % shelfSnaps.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, shelfSnaps.length]);

  const activeCategoryChips = useMemo(() => {
    const st = D.STORES.find((s) => s.id === storeId);
    const cats = (st?.cats || []) as string[];
    const catLabels = cats
      .map((cid) => D.CATS.find((c) => c.id === cid))
      .filter(Boolean)
      .map((c) => tx(c!, lang));
    return [...new Set([...catLabels, ...groups])].slice(0, 6);
  }, [storeId, groups, lang]);

  return (
    <section
      aria-label={pk({ tr: "4 Katmanlı Dükkân Vitrini", en: "4-Layer Shop Showcase" }, lang)}
      style={sx(
        "margin-top:18px;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);padding:18px 20px;display:grid;gap:16px",
      )}
    >
      {/* Layer 1: Showcase Header & Provenance */}
      <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap")}>
        <div>
          <div style={sx("font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-primary)")}>
            {pk({ tr: "4 KATMANLI VİTRİN · CANLI RAF & ÇEŞİT HARİTASI", en: "4-LAYER SHOWCASE · LIVE SHELF & ASSORTMENT" }, lang)}
          </div>
          <div style={sx("font-size:13.5px;color:var(--text-muted);margin-top:2px")}>
            {storeName} · {where} · {mode === "toptan" ? "Toptan Vitrin" : "Vitrin Görünümü"}
          </div>
        </div>
        {verified && (
          <span style={sx("display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:999px;background:var(--color-success-soft);color:var(--color-success-accent);font-size:12px;font-weight:800")}>
            <Icon name="verify" size={13} />
            {pk({ tr: "Onaylı Kapı Kaydı", en: "Verified Door Record" }, lang)}
          </span>
        )}
      </div>

      {/* Layer 2: Active Campaigns for this Shop */}
      {shopCampaigns.length > 0 && (
        <div style={sx("display:grid;gap:8px")}>
          {shopCampaigns.map((cmp) => (
            <div
              key={cmp.id}
              style={sx("padding:11px 14px;border-radius:12px;border:1px solid var(--color-accent);background:var(--color-accent-soft);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap")}
            >
              <div>
                <div style={sx("font-size:13.5px;font-weight:800;color:var(--text-heading)")}>
                  ⭐ {cmp.title}
                </div>
                <div style={sx("font-size:12px;color:var(--text-body)")}>{cmp.sub}</div>
              </div>
              {cmp.daysLeft != null && (
                <span style={sx("font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--color-accent);color:#fff")}>
                  {pk({ tr: `Son ${cmp.daysLeft} gün`, en: `${cmp.daysLeft}d left` }, lang)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Layer 3: Clickable Live Shelf Snaps + Lightbox */}
      <div>
        <div style={sx("font-size:12px;font-weight:800;color:var(--text-heading);margin-bottom:8px")}>
          {pk({ tr: "Canlı Raf & Tezgâh Kareleri (büyütmek için dokunun)", en: "Live Shelf Snaps (tap to enlarge)" }, lang)}
        </div>
        <div style={sx("display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px")}>
          {shelfSnaps.map((snap, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              style={sx(
                "padding:0;border-radius:12px;border:1px solid var(--border-strong);background:var(--surface-muted);overflow:hidden;cursor:pointer;text-align:start;font-family:inherit",
              )}
            >
              <div style={sx("aspect-ratio:16/10;overflow:hidden")}>
                <ImageSlot src={snap.src} placeholder={snap.caption} imgClassName="han-media-zoom" decorative />
              </div>
              <div style={sx("padding:6px 8px;font-size:11px;font-weight:700;color:var(--text-body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                {snap.caption}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Layer 4: Assortment Map */}
      {activeCategoryChips.length > 0 && (
        <div>
          <div style={sx("font-size:12px;font-weight:800;color:var(--text-heading);margin-bottom:8px")}>
            {pk({ tr: "Tezgâh Çeşit Haritası", en: "Storefront Assortment Map" }, lang)}
          </div>
          <div style={sx("display:flex;gap:6px;flex-wrap:wrap")}>
            {activeCategoryChips.map((chip) => (
              <span
                key={chip}
                style={sx("height:28px;padding:0 11px;border-radius:999px;display:inline-flex;align-items:center;font-size:12px;font-weight:700;background:var(--color-primary-soft);color:var(--color-primary)")}
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Overlay */}
      {lightboxIdx != null && shelfSnaps[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
          style={sx("position:fixed;inset:0;z-index:90;background:rgba(12,13,16,0.88);display:flex;align-items:center;justify-content:center;padding:20px")}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={sx("max-width:720px;width:100%;border-radius:18px;overflow:hidden;background:var(--surface-card);border:1px solid var(--border-strong)")}
          >
            <div style={sx("aspect-ratio:16/10;background:#000")}>
              <ImageSlot src={shelfSnaps[lightboxIdx].src} placeholder={shelfSnaps[lightboxIdx].caption} />
            </div>
            <div style={sx("padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px")}>
              <span style={sx("font-size:13.5px;font-weight:700;color:var(--text-heading)")}>
                {shelfSnaps[lightboxIdx].caption}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                style={sx("height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface-muted);color:var(--text-heading);font-family:inherit;font-size:12px;font-weight:800;cursor:pointer")}
              >
                {pk({ tr: "Kapat", en: "Close" }, lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
