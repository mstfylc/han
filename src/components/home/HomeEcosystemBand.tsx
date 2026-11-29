"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

import type { Lang, Mode } from "@/data/types";
import { Button, Icon } from "@/ds";
import {
  BAZAAR_LIFE_VENUES,
  classifyCampaignTier,
  daysLeftForCampaign,
  getActiveCampaigns,
} from "@/lib/ecosystem";
import { loc, tx } from "@/lib/i18n";
import { sx } from "@/lib/sx";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface HomeEcosystemBandProps {
  lang: Lang;
  mode: Mode;
}

export function HomeEcosystemBand({ lang, mode }: HomeEcosystemBandProps) {
  const router = useRouter();

  const tierCampaigns = useMemo(() => {
    const all = getActiveCampaigns();
    return all.slice(0, 3).map((c) => ({
      id: String(c.id),
      tier: classifyCampaignTier(c),
      tag: loc(c, "tag", lang),
      title: tx(c, lang),
      sub: loc(c, "sub", lang),
      daysLeft: daysLeftForCampaign(loc(c, "until", lang)),
    }));
  }, [lang]);

  const fieldLifeCards = useMemo(
    () =>
      BAZAAR_LIFE_VENUES.filter(
        (v) => v.kind === "hotel" || v.kind === "cafe" || v.kind === "diner" || v.kind === "cargo",
      ).slice(0, 4),
    [],
  );

  return (
    <section style={sx("margin-top:32px;display:grid;gap:18px")}>
      {/* Row 1: 3-Tier Live Campaigns synced to dual mode */}
      <div
        style={sx(
          "padding:20px;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card)",
        )}
      >
        <div style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap")}>
          <div>
            <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
              {mode === "toptan"
                ? pk({ tr: "TOPTAN ODAKLI CANLI KAMPANYALAR", en: "WHOLESALE-SYNCED CAMPAIGNS" }, lang)
                : pk({ tr: "3 KADEMELİ CANLI EKOSİSTEM FIRSATLARI", en: "3-TIER LIVE ECOSYSTEM CAMPAIGNS" }, lang)}
            </div>
            <h2 className="han-display" style={sx("font-size:22px;font-weight:700;color:var(--text-heading);margin:4px 0 0")}>
              {pk({ tr: "Esnaf, Han ve Mekan Kampanyaları", en: "Merchant, Han & Venue Campaigns" }, lang)}
            </h2>
          </div>
          <Button size="sm" color="accent" variant="light" onClick={() => router.push("/kampanyalar")}>
            {pk({ tr: "Tüm Kampanyalar →", en: "All Campaigns →" }, lang)}
          </Button>
        </div>

        <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:12px;margin-top:14px")}>
          {tierCampaigns.map((c) => {
            const tierLabel =
              c.tier === "merchant"
                ? pk({ tr: "Esnaf Vitrin", en: "Merchant" }, lang)
                : c.tier === "han"
                  ? pk({ tr: "Han Yönetimi", en: "Han Notice" }, lang)
                  : pk({ tr: "Mekân Avantajı", en: "Venue Perk" }, lang);
            return (
              <button
                key={c.id}
                type="button"
                className="han-card-lift"
                onClick={() => router.push("/kampanyalar")}
                style={sx(
                  "display:flex;flex-direction:column;gap:6px;padding:14px;border-radius:14px;border:1px solid var(--border-default);background:var(--surface-muted);text-align:start;cursor:pointer;font-family:inherit",
                )}
              >
                <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%")}>
                  <span style={sx("font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--color-primary-soft);color:var(--color-primary)")}>
                    {tierLabel}
                  </span>
                  {c.daysLeft != null && (
                    <span style={sx("font-size:11px;font-weight:800;color:var(--color-accent)")}>
                      {pk({ tr: `Son ${c.daysLeft} gün`, en: `${c.daysLeft}d left` }, lang)}
                    </span>
                  )}
                </div>
                <div style={sx("font-size:15px;font-weight:800;color:var(--text-heading)")}>{c.title}</div>
                <div style={sx("font-size:12.5px;color:var(--text-muted);line-height:1.4")}>{c.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: 4 Field Life / Hospitality Cards */}
      <div
        style={sx(
          "padding:20px;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card)",
        )}
      >
        <div style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap")}>
          <div>
            <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-primary)")}>
              {pk({ tr: "SAHA YAŞAMI & KARGO", en: "FIELD LIFE & CARGO" }, lang)}
            </div>
            <h2 className="han-display" style={sx("font-size:22px;font-weight:700;color:var(--text-heading);margin:4px 0 0")}>
              {pk({ tr: "Otel, Avlu Kahvesi, Esnaf Lokantası & Kargo", en: "Hotels, Courtyard Coffee, Diners & Cargo" }, lang)}
            </h2>
          </div>
          <Button size="sm" color="primary" variant="outline" onClick={() => router.push("/yasam")}>
            {pk({ tr: "Çarşı Yaşam Rehberi →", en: "Bazaar Life Guide →" }, lang)}
          </Button>
        </div>

        <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px;margin-top:14px")}>
          {fieldLifeCards.map((v) => (
            <button
              key={v.id}
              type="button"
              className="han-card-lift"
              onClick={() => router.push("/yasam")}
              style={sx(
                "display:flex;flex-direction:column;gap:5px;padding:14px;border-radius:14px;border:1px solid var(--border-default);background:var(--surface-muted);text-align:start;cursor:pointer;font-family:inherit",
              )}
            >
              <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%")}>
                <span style={sx("font-size:11.5px;font-weight:800;color:var(--color-primary)")}>
                  🚶 {v.walkMinsToSantral} {pk({ tr: "dk · Santral", en: "min · Santral" }, lang)}
                </span>
                <span style={sx("font-size:11px;font-weight:700;color:var(--text-muted)")}>{v.hours}</span>
              </div>
              <div style={sx("font-size:14.5px;font-weight:800;color:var(--text-heading)")}>{v.name}</div>
              <div style={sx("font-size:12.5px;color:var(--text-muted);line-height:1.4")}>{v.summary[lang] || v.summary.tr}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Row 3: Quick Ecosystem Shortcuts */}
      <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px")}>
        <button
          type="button"
          className="han-card-lift"
          onClick={() => router.push("/han-yonetimi")}
          style={sx(
            "display:flex;align-items:center;gap:12px;padding:16px 18px;border-radius:16px;border:1px solid var(--border-strong);background:var(--surface-card);text-align:start;cursor:pointer;font-family:inherit",
          )}
        >
          <span style={sx("width:40px;height:40px;border-radius:12px;background:var(--color-primary-soft);color:var(--color-primary);display:inline-flex;align-items:center;justify-content:center;flex:none")}>
            <Icon name="building" size={20} />
          </span>
          <span style={sx("flex:1;min-width:0")}>
            <span style={sx("display:block;font-size:15px;font-weight:800;color:var(--text-heading)")}>
              {pk({ tr: "Han Yönetimi & Bina Müdürlüğü", en: "Han Management & Office Portal" }, lang)}
            </span>
            <span style={sx("display:block;font-size:12.5px;color:var(--text-muted)")}>
              {pk({ tr: "39 han · doluluk, boş kapı ve onay kuyruğu", en: "39 hans · occupancy, vacant doors & verification" }, lang)}
            </span>
          </span>
        </button>

        <button
          type="button"
          className="han-card-lift"
          onClick={() => router.push("/mobil")}
          style={sx(
            "display:flex;align-items:center;gap:12px;padding:16px 18px;border-radius:16px;border:1px solid var(--color-accent);background:var(--color-accent-soft);text-align:start;cursor:pointer;font-family:inherit",
          )}
        >
          <span style={sx("width:40px;height:40px;border-radius:12px;background:var(--color-accent);color:#fff;display:inline-flex;align-items:center;justify-content:center;flex:none")}>
            <Icon name="smartphone" size={20} />
          </span>
          <span style={sx("flex:1;min-width:0")}>
            <span style={sx("display:block;font-size:15px;font-weight:800;color:var(--text-heading)")}>
              {pk({ tr: "HAN Mobil Uygulama & Çevrimdışı PWA", en: "HAN Mobile App & Offline PWA" }, lang)}
            </span>
            <span style={sx("display:block;font-size:12.5px;color:var(--text-body)")}>
              {pk({ tr: "iOS & Android etkileşimli önizleme + tek dokunuş kurulum", en: "Interactive iOS & Android preview + offline install" }, lang)}
            </span>
          </span>
        </button>

        <button
          type="button"
          className="han-card-lift"
          onClick={() => router.push("/etkinlik")}
          style={sx(
            "display:flex;align-items:center;gap:12px;padding:16px 18px;border-radius:16px;border:1px solid var(--border-strong);background:var(--surface-card);text-align:start;cursor:pointer;font-family:inherit",
          )}
        >
          <span style={sx("width:40px;height:40px;border-radius:12px;background:var(--color-primary-soft);color:var(--color-primary);display:inline-flex;align-items:center;justify-content:center;flex:none")}>
            <Icon name="calendar" size={20} />
          </span>
          <span style={sx("flex:1;min-width:0")}>
            <span style={sx("display:block;font-size:15px;font-weight:800;color:var(--text-heading)")}>
              {pk({ tr: "Zanaat Atölyeleri & Sezon Takvimi", en: "Craft Workshops & Season Calendar" }, lang)}
            </span>
            <span style={sx("display:block;font-size:12.5px;color:var(--text-muted)")}>
              {pk({ tr: "Sadekârlık, tadım günleri ve han turları", en: "Goldsmith demos, tastings & guided tours" }, lang)}
            </span>
          </span>
        </button>
      </div>
    </section>
  );
}
