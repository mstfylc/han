"use client";

// HAN — Kampanyalar (/kampanyalar): 3-tier bazaar campaigns (merchant | han | venue),
// synced to buying mode (wholesale/retail), area filter, and expiry countdown.

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import * as D from "@/data/han-data";
import * as L from "@/data/han-logic";
import type { Lang } from "@/data/types";
import { Button, EmptyState, Icon } from "@/ds";
import { ImageSlot } from "@/components/ImageSlot";
import {
  classifyCampaignTier,
  daysLeftForCampaign,
  getActiveCampaigns,
  type CampaignTier,
} from "@/lib/ecosystem";
import { loc, tx } from "@/lib/i18n";
import { pagePad } from "@/lib/layout";
import { href } from "@/lib/routes";
import { storePhoto } from "@/lib/shop";
import { sx } from "@/lib/sx";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export default function CampaignsPage() {
  const { state, save, toast } = useApp();
  const router = useRouter();
  const { lang, mode } = state;
  const [tierFilter, setTierFilter] = useState<"all" | CampaignTier>("all");
  const [areaFilter, setAreaFilter] = useState<string>("all");

  const tierTabs: { id: "all" | CampaignTier; label: string }[] = [
    { id: "all", label: pk({ tr: "Tüm Kademeler", en: "All Tiers", ru: "Все уровни", ar: "كل الفئات" }, lang) },
    { id: "merchant", label: pk({ tr: "Esnaf Vitrini", en: "Merchant Deals", ru: "Лавки", ar: "عروض التجار" }, lang) },
    { id: "han", label: pk({ tr: "Han & Bölge", en: "Han & Area", ru: "Ханы", ar: "الخانات" }, lang) },
    { id: "venue", label: pk({ tr: "Mekân & Lojistik", en: "Venue & Logistics", ru: "Места", ar: "الأماكن" }, lang) },
  ];

  const items = useMemo(() => {
    const all = getActiveCampaigns();
    return all
      .map((c) => {
        const tier = classifyCampaignTier(c);
        const st = c.store ? D.STORES.find((s) => s.id === c.store) : null;
        const area = D.AREAS.find((a) => a.id === c.area);
        const until = loc(c, "until", lang);
        return {
          id: String(c.id),
          tier,
          title: tx(c, lang),
          sub: loc(c, "sub", lang),
          tag: loc(c, "tag", lang),
          until,
          daysLeft: daysLeftForCampaign(until),
          areaId: String(c.area || ""),
          areaName: area ? tx(area, lang) : "",
          storeId: st ? String(st.id) : null,
          storeName: st ? String(st.name) : null,
          photo: st ? storePhoto(st) : "/assets/editorial-bijuteri.jpg",
          tone: String(c.tone || "primary"),
        };
      })
      .filter((c) => tierFilter === "all" || c.tier === tierFilter)
      .filter((c) => areaFilter === "all" || c.areaId === areaFilter);
  }, [tierFilter, areaFilter, lang]);

  const addDealToPlan = (title: string) => {
    const next = (state.buyList || []).concat([{ id: "cmp_" + Date.now(), name: title, qty: mode === "toptan" ? "20" : "1", target: "" }]);
    save({ buyList: next });
    toast(pk({ tr: "Kampanya gün planına eklendi", en: "Campaign added to your day plan", ru: "Акция добавлена в план", ar: "تمت إضافة العرض إلى خطتك" }, lang));
  };

  return (
    <div style={sx("max-width:1480px;margin:0 auto;" + pagePad(state.vw))}>
      {/* Editorial Hero */}
      <section
        style={sx(
          "position:relative;overflow:hidden;border-radius:var(--radius-card, 18px);padding:26px 28px;background:var(--surface-brand, #102030);background-image:linear-gradient(125deg, rgba(16,32,48,.92) 0%, rgba(16,32,48,.78) 60%, rgba(16,32,48,.62) 100%), url('/assets/editorial-bijuteri.jpg');background-size:cover;background-position:center;box-shadow:var(--shadow-float)",
        )}
      >
        <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap")}>
          <div>
            <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--color-accent)")}>
              {mode === "toptan"
                ? pk({ tr: "TOPTAN ODAKLI · 3 KADEMELİ CANLI KAMPANYALAR", en: "WHOLESALE-SYNCED · 3-TIER CAMPAIGNS" }, lang)
                : pk({ tr: "TARİHİ YARIMADA · 3 KADEMELİ CANLI FIRSATLAR", en: "HISTORIC PENINSULA · 3-TIER LIVE DEALS" }, lang)}
            </div>
            <h1 className="han-display" style={sx("font-size:clamp(24px, 3vw, 36px);font-weight:700;color:#fff;margin:8px 0 0")}>
              {pk({ tr: "Bu Hafta Çarşıda Kampanyalar", en: "Bazaar Campaigns This Week", ru: "Акции и скидки на базаре", ar: "عروض وحملات السوق هذا الأسبوع" }, lang)}
            </h1>
            <p style={sx("font-size:14.5px;color:rgba(255,255,255,.84);margin:8px 0 0;max-width:60ch;line-height:1.5")}>
              {pk({
                tr: "Esnafın doğrudan açtığı 30 günlük vitrin fırsatları, han duyuruları ve saha mekânı avantajları.",
                en: "Direct merchant deals, han office announcements, and field venue perks — synced to your buying mode.",
              }, lang)}
            </p>
          </div>
          <div style={sx("display:flex;gap:8px;flex-wrap:wrap")}>
            <Button color="accent" size="md" onClick={() => router.push("/plan")}>
              {pk({ tr: "Rotamı Aç", en: "Open My Route" }, lang)}
            </Button>
            <Button
              variant="outline"
              color="secondary"
              size="md"
              style={{ color: "#fff", borderColor: "rgba(255,255,255,0.42)", background: "rgba(255,255,255,0.10)" }}
              onClick={() => router.push("/esnaf/yonet")}
            >
              {pk({ tr: "Esnaf 30 sn Kampanya Aç", en: "Publish 30s Deal" }, lang)}
            </Button>
          </div>
        </div>
      </section>

      {/* 3-Tier Filter Tabs */}
      <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:18px")}>
        <div role="tablist" style={sx("display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:var(--surface-muted);border:1px solid var(--border-strong);flex-wrap:wrap")}>
          {tierTabs.map((t) => {
            const on = tierFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTierFilter(t.id)}
                style={sx(
                  "height:32px;padding:0 13px;border-radius:999px;border:0;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;" +
                    (on
                      ? "background:var(--color-primary);color:#fff"
                      : "background:transparent;color:var(--text-body)"),
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Semt Filter Bar */}
        <div style={sx("display:flex;align-items:center;gap:6px;flex-wrap:wrap")}>
          <button
            type="button"
            onClick={() => setAreaFilter("all")}
            style={sx(
              "height:32px;padding:0 12px;border-radius:999px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;border:1px solid " +
                (areaFilter === "all"
                  ? "var(--color-accent);background:var(--color-accent);color:#fff"
                  : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
            )}
          >
            {pk({ tr: "Tüm Semtler", en: "All Areas" }, lang)}
          </button>
          {D.AREAS.map((a) => {
            const on = areaFilter === a.id;
            return (
              <button
                key={String(a.id)}
                type="button"
                onClick={() => setAreaFilter(String(a.id))}
                style={sx(
                  "height:32px;padding:0 12px;border-radius:999px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;border:1px solid " +
                    (on
                      ? "var(--color-accent);background:var(--color-accent);color:#fff"
                      : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
                )}
              >
                {tx(a, lang)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Campaign Cards */}
      {items.length === 0 ? (
        <div style={sx("margin-top:20px")}>
          <EmptyState
            icon="star"
            tone="neutral"
            title={pk({ tr: "Bu filtrede aktif kampanya yok", en: "No active campaigns for this filter" }, lang)}
            description={pk({ tr: "Tüm kademeleri veya tüm semtleri seçerek fırsatları görebilirsiniz.", en: "Reset tier or area filters to view all deals." }, lang)}
            actions={
              <Button color="primary" size="sm" onClick={() => { setTierFilter("all"); setAreaFilter("all"); }}>
                {pk({ tr: "Filtreleri Temizle", en: "Reset Filters" }, lang)}
              </Button>
            }
          />
        </div>
      ) : (
        <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:16px;margin-top:18px")}>
          {items.map((c) => {
            const tierBadge =
              c.tier === "merchant"
                ? pk({ tr: "Esnaf Vitrini", en: "Merchant" }, lang)
                : c.tier === "han"
                  ? pk({ tr: "Han & Bölge", en: "Han" }, lang)
                  : pk({ tr: "Mekân", en: "Venue" }, lang);
            return (
              <article
                key={c.id}
                className="han-card-lift"
                style={sx(
                  "display:flex;flex-direction:column;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);overflow:hidden",
                )}
              >
                <div style={sx("position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--surface-muted)")}>
                  <ImageSlot src={c.photo} placeholder={c.title} imgClassName="han-media-zoom" decorative />
                  <span
                    style={sx(
                      "position:absolute;top:12px;inset-inline-start:12px;display:inline-flex;align-items:center;height:25px;padding:0 11px;border-radius:999px;font-size:11.5px;font-weight:800;background:var(--color-" +
                        c.tone + ");color:#fff",
                    )}
                  >
                    {tierBadge} · {c.tag}
                  </span>
                  {c.daysLeft != null && (
                    <span
                      style={sx(
                        "position:absolute;top:12px;inset-inline-end:12px;height:25px;padding:0 10px;border-radius:999px;display:inline-flex;align-items:center;font-size:11px;font-weight:800;background:var(--surface-glass);backdrop-filter:blur(8px);color:var(--color-accent)",
                      )}
                    >
                      ⏳ {pk({ tr: `Son ${c.daysLeft} gün`, en: `${c.daysLeft}d left` }, lang)}
                    </span>
                  )}
                  {c.areaName && (
                    <span
                      style={sx(
                        "position:absolute;bottom:10px;inset-inline-end:10px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;background:var(--surface-glass);backdrop-filter:blur(10px);color:var(--text-heading)",
                      )}
                    >
                      📍 {c.areaName}
                    </span>
                  )}
                </div>

                <div style={sx("padding:16px 18px;display:flex;flex-direction:column;gap:8px;flex:1")}>
                  <h2 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:0;line-height:1.3")}>
                    {c.title}
                  </h2>
                  <p style={sx("font-size:13.5px;color:var(--text-muted);margin:0;line-height:1.45")}>
                    {c.sub}
                  </p>
                  <div style={sx("display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:var(--color-primary);margin-top:auto;padding-top:6px")}>
                    <Icon name="time" size={14} />
                    <span>{c.until}</span>
                  </div>
                  <div style={sx("display:flex;gap:8px;flex-wrap:wrap;margin-top:6px")}>
                    <Button
                      color="primary"
                      size="sm"
                      onClick={() =>
                        c.storeId
                          ? router.push(href.store(c.storeId))
                          : router.push(
                              href.search(
                                tx(
                                  D.CATS.find((k) =>
                                    D.STORES.some((s) => L.areaOf(D, s) === c.areaId && (s.cats || []).includes(String(k.id))),
                                  ) || D.CATS[0],
                                  lang,
                                ),
                              ),
                            )
                      }
                    >
                      {c.storeName
                        ? pk({ tr: `${c.storeName} Vitrinine Git`, en: `Open ${c.storeName}` }, lang)
                        : pk({ tr: "Bölgedeki Dükkânları Gör", en: "Browse Area Shops" }, lang)}
                    </Button>
                    <Button
                      variant="outline"
                      color="accent"
                      size="sm"
                      onClick={() => addDealToPlan(c.storeName || c.title)}
                    >
                      {pk({ tr: "+ Rotaya Ekle", en: "+ Add to Plan" }, lang)}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
