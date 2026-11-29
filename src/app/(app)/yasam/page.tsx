"use client";

// HAN — Çarşı Yaşam Rehberi (/yasam): 7 hospitality & logistics tabs, 5 amenity filters,
// cargo cutoff countdown, historic courtyards, and direct contact/directions Drawer.

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import * as D from "@/data/han-data";
import * as SC from "@/data/han-scale";
import type { Lang } from "@/data/types";
import { Button, Drawer, Icon } from "@/ds";
import { ImageSlot } from "@/components/ImageSlot";
import {
  BAZAAR_LIFE_VENUES,
  LIFE_AMENITY_FILTERS,
  LIFE_KIND_TABS,
  isNearCargoCutoff,
  type BazaarLifeVenue,
  type LifeAmenity,
  type LifeVenueKind,
} from "@/lib/ecosystem";
import { loc, tx } from "@/lib/i18n";
import { pagePad } from "@/lib/layout";
import { href } from "@/lib/routes";
import { medStyle } from "@/lib/shop";
import { sx } from "@/lib/sx";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

const HISTORIC_COURTYARDS = [
  {
    id: "buyukyeni",
    year: "1764",
    photo: "/assets/editorial-avlu.jpg",
    title: { tr: "Büyük Yeni Han — Çift Avlulu Taş Galeri", en: "Büyük Yeni Han — Twin Stone Courtyards", ru: "Бююк Ени Хан (1764)", ar: "بويوك يني خان (١٧٦٤)" },
    desc: { tr: "Sultan III. Mustafa dönemi anıtsal hanı. Taş revaklar altında gümüş atölyeleri, dokuma ve sakin avlu molası.", en: "Monumental 1764 Ottoman han with silver workshops, heritage textiles, and peaceful stone colonnades.", ru: "Монументальный османский хан с мастерскими серебра и тихим двориком.", ar: "خان عثماني تاريخي يضم ورش الفضة والأفنية الهادئة." },
  },
  {
    id: "kurkcu",
    year: "1467",
    photo: "/assets/editorial-tekstil.jpg",
    title: { tr: "Kürkçü Han — İstanbul'un En Eski Hanı", en: "Kürkçü Han — Istanbul's Oldest Surviving Han", ru: "Кюркчю Хан (1467)", ar: "كوركجو خان (١٤٦٧)" },
    desc: { tr: "Fatih Sultan Mehmet dönemi sadrazamı Mahmud Paşa vakfı. Bugün çeyiz, havlu ve pamuklu tekstil merkezi.", en: "Commissioned in 1467 under Mehmed II; today the hub of organic cotton towels and bridal linens.", ru: "Старейший хан Стамбула, центр текстиля и полотенец.", ar: "أقدم خان في إسطنبول ومركز المنسوجات والمناشف." },
  },
  {
    id: "zincirli",
    year: "18. yy",
    photo: "/assets/editorial-han.jpg",
    title: { tr: "Zincirli Han — Şadırvanlı Kuyum & Halı Avlusu", en: "Zincirli Han — Fountain Courtyard of Carpets & Jewelry", ru: "Зинджирли Хан", ar: "زنجيرلي خان" },
    desc: { tr: "Kapalıçarşı'nın hemen içinde nefes aldıran iki katlı avlusu, el dokuma halı galerileri ve sadekâr atölyeleri.", en: "A sunlit two-story sanctuary inside the Grand Bazaar famed for heirloom carpets and goldsmiths.", ru: "Двухэтажный двор внутри Гранд-базара: ковры и ювелирные мастера.", ar: "فناء هادئ داخل السوق المسقوف للسجاد والمجوهرات." },
  },
];

export default function BazaarLifePage() {
  const { state, save, toast } = useApp();
  const router = useRouter();
  const { lang } = state;

  const [kindFilter, setKindFilter] = useState<LifeVenueKind>("all");
  const [selectedAmenities, setSelectedAmenities] = useState<LifeAmenity[]>([]);
  const [activeVenue, setActiveVenue] = useState<BazaarLifeVenue | null>(null);

  const toggleAmenity = (am: LifeAmenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am],
    );
  };

  const filteredVenues = useMemo(
    () =>
      BAZAAR_LIFE_VENUES.filter((v) => kindFilter === "all" || v.kind === kindFilter).filter((v) =>
        selectedAmenities.every((am) => v.amenities.includes(am)),
      ),
    [kindFilter, selectedAmenities],
  );

  const breakSpots = useMemo(
    () => SC.SERVICE_POIS.filter((p) => p.kind === "mola" || p.kind === "wc" || p.kind === "atm"),
    [],
  );

  return (
    <div style={sx("max-width:1480px;margin:0 auto;" + pagePad(state.vw))}>
      {/* Editorial Hero */}
      <section
        style={sx(
          "position:relative;overflow:hidden;border-radius:var(--radius-card, 18px);padding:28px 30px;background:var(--surface-brand, #102030);background-image:linear-gradient(125deg, rgba(16,32,48,.90) 0%, rgba(16,32,48,.76) 58%, rgba(16,32,48,.58) 100%), url('/assets/editorial-avlu.jpg');background-size:cover;background-position:center;box-shadow:var(--shadow-float)",
        )}
      >
        <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--color-accent)")}>
          {pk({ tr: "ÇARŞI YAŞAM, KONAKLAMA & KARGO REHBERİ", en: "BAZAAR LIFE, HOSPITALITY & CARGO GUIDE" }, lang)}
        </div>
        <h1 className="han-display" style={sx("font-size:clamp(24px, 3vw, 36px);font-weight:700;color:#fff;margin:8px 0 0")}>
          {pk({ tr: "Tarihi Avlular, Oteller, Esnaf Lokantaları & Kargo", en: "Historic Courtyards, Hotels, Diners & Cargo" }, lang)}
        </h1>
        <p style={sx("font-size:14.5px;color:rgba(255,255,255,.84);margin:8px 0 0;max-width:62ch;line-height:1.5")}>
          {pk({
            tr: "Koli emaneti, hızlı öğle molası, tarihi avlu kahvesi ve son kargo kabul saatleri — Santral Han yürüme süresiyle tek yerde.",
            en: "Parcel hold, quick merchant lunch, historic courtyard coffee, and live cargo cutoffs — measured from Santral Han.",
          }, lang)}
        </p>
        <div style={sx("display:flex;gap:8px;flex-wrap:wrap;margin-top:16px")}>
          <Button color="accent" size="md" onClick={() => router.push("/harita?poi=mola")}>
            {pk({ tr: "☕ Kahve & Mola Noktalarını Haritada Gör", en: "☕ Open Coffee Breaks on Map" }, lang)}
          </Button>
          <Button
            variant="outline"
            color="secondary"
            size="md"
            style={{ color: "#fff", borderColor: "rgba(255,255,255,0.42)", background: "rgba(255,255,255,0.10)" }}
            onClick={() => router.push("/etkinlik")}
          >
            {pk({ tr: "📅 Bu Haftaki Etkinlikler", en: "📅 Events This Week" }, lang)}
          </Button>
        </div>
      </section>

      {/* 7 Kind Tabs + 5 Amenity Filters */}
      <section style={sx("margin-top:22px;display:grid;gap:12px")}>
        <div style={sx("display:flex;gap:6px;flex-wrap:wrap")}>
          {LIFE_KIND_TABS.map((t) => {
            const on = kindFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setKindFilter(t.id)}
                style={sx(
                  "height:34px;padding:0 13px;border-radius:999px;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:6px;border:1px solid " +
                    (on
                      ? "var(--color-primary);background:var(--color-primary);color:#fff"
                      : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
                )}
              >
                <Icon name={t.icon} size={14} />
                {t.label[lang] || t.label.tr}
              </button>
            );
          })}
        </div>

        <div style={sx("display:flex;align-items:center;gap:6px;flex-wrap:wrap")}>
          <span style={sx("font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--text-muted)")}>
            {pk({ tr: "Özellik Filtresi:", en: "Amenities:" }, lang)}
          </span>
          {LIFE_AMENITY_FILTERS.map((am) => {
            const on = selectedAmenities.includes(am.id);
            return (
              <button
                key={am.id}
                type="button"
                onClick={() => toggleAmenity(am.id)}
                style={sx(
                  "height:28px;padding:0 11px;border-radius:8px;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;border:1px solid " +
                    (on
                      ? "var(--color-accent);background:var(--color-accent-soft);color:var(--color-accent-accent)"
                      : "var(--border-default);background:var(--surface-muted);color:var(--text-body)"),
                )}
              >
                {on ? "✓ " : ""}
                {am.label[lang] || am.label.tr}
              </button>
            );
          })}
        </div>

        {/* Venue Cards */}
        <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:14px;margin-top:4px")}>
          {filteredVenues.map((v) => {
            const cargoWarn = Boolean(v.cargoCutoff && isNearCargoCutoff(new Date(), v.cargoCutoff));
            return (
              <article
                key={v.id}
                className="han-card-lift"
                onClick={() => setActiveVenue(v)}
                style={sx(
                  "padding:16px 18px;border-radius:var(--radius-card, 18px);border:1px solid " +
                    (cargoWarn ? "var(--color-warning)" : "var(--border-strong)") +
                    ";background:var(--surface-card);box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:8px;cursor:pointer",
                )}
              >
                <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap")}>
                  <span style={sx("font-size:11.5px;font-weight:800;color:var(--color-primary)")}>
                    🚶 {v.walkMinsToSantral} {pk({ tr: "dk · Santral Han", en: "min · Santral" }, lang)}
                  </span>
                  <span style={sx("font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--surface-muted);color:var(--text-muted)")}>
                    {v.hours}
                  </span>
                </div>

                <h3 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:0")}>
                  {v.name}
                </h3>
                <div style={sx("font-size:12px;color:var(--text-muted)")}>📍 {v.area}</div>
                <p style={sx("font-size:13px;color:var(--text-body);margin:0;line-height:1.45")}>
                  {v.summary[lang] || v.summary.tr}
                </p>

                {v.cargoCutoff && (
                  <div style={sx("padding:5px 9px;border-radius:8px;font-size:11.5px;font-weight:800;background:" + (cargoWarn ? "var(--color-warning-soft);color:var(--color-warning-accent)" : "var(--color-info-soft);color:var(--color-info-accent)"))}>
                    ⏰ {pk({ tr: `Son kargo kabul: ${v.cargoCutoff}`, en: `Cargo cutoff: ${v.cargoCutoff}` }, lang)}
                    {cargoWarn ? " · Yaklaşıyor!" : ""}
                  </div>
                )}

                {v.perk && (
                  <div style={sx("font-size:11.5px;font-weight:700;color:var(--color-accent)")}>
                    ⭐ {v.perk[lang] || v.perk.tr}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Historic Courtyards */}
      <section style={sx("margin-top:28px")}>
        <h2 className="han-display" style={sx("font-size:22px;font-weight:700;color:var(--text-heading);margin:0")}>
          {pk({ tr: "Mutlaka Görülmesi Gereken Tarihi Avlular", en: "Must-Visit Historic Courtyards" }, lang)}
        </h2>
        <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:16px;margin-top:14px")}>
          {HISTORIC_COURTYARDS.map((h) => (
            <article
              key={h.id}
              className="han-card-lift"
              style={sx("border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);overflow:hidden;display:flex;flex-direction:column")}
            >
              <div style={sx("position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--surface-muted)")}>
                <ImageSlot src={h.photo} placeholder={tx(h.title, lang)} imgClassName="han-media-zoom" decorative />
                <span style={sx("position:absolute;top:12px;inset-inline-start:12px;padding:3px 10px;border-radius:999px;background:var(--color-primary);color:#fff;font-size:12px;font-weight:800")}>
                  🏛️ {h.year}
                </span>
              </div>
              <div style={sx("padding:16px 18px;display:flex;flex-direction:column;gap:8px;flex:1")}>
                <h3 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:0")}>{tx(h.title, lang)}</h3>
                <p style={sx("font-size:13.5px;color:var(--text-muted);margin:0;line-height:1.5")}>{tx(h.desc, lang)}</p>
                <div style={sx("margin-top:auto;padding-top:8px;display:flex;gap:8px;flex-wrap:wrap")}>
                  <Button color="primary" size="sm" iconStart="floor-layer" onClick={() => router.push(href.place(h.id))}>
                    {pk({ tr: "Kat Planı & Rehber", en: "Floor Plan & Guide" }, lang)}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Field Breaks & Essentials */}
      <section style={sx("margin-top:28px")}>
        <div style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap")}>
          <div>
            <h2 className="han-display" style={sx("font-size:22px;font-weight:700;color:var(--text-heading);margin:0")}>
              {pk({ tr: "Mola, Kahve, WC & ATM Noktaları", en: "Coffee Breaks, WC & ATM Stops" }, lang)}
            </h2>
            <p style={sx("font-size:13.5px;color:var(--text-muted);margin:4px 0 0")}>
              {pk({ tr: "Tek dokunuşla Google Haritalar yürüyüş tarifi açılır.", en: "One tap opens walking directions in Google Maps." }, lang)}
            </p>
          </div>
          <Button variant="outline" color="primary" size="sm" onClick={() => router.push("/harita?poi=all")}>
            {pk({ tr: "Tümünü Haritada Gör ↗", en: "View All on Map ↗" }, lang)}
          </Button>
        </div>

        <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:12px;margin-top:14px")}>
          {breakSpots.slice(0, 8).map((poi) => (
            <div
              key={poi.id}
              style={sx("padding:14px 16px;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:6px")}
            >
              <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px")}>
                <span style={sx("font-size:14px;font-weight:800;color:var(--text-heading)")}>{tx(poi.title, lang)}</span>
                <span style={sx("font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--surface-muted);color:var(--text-muted)")}>
                  {poi.hours}
                </span>
              </div>
              <div style={sx("font-size:12.5px;font-weight:700;color:var(--color-primary)")}>📍 {tx(poi.sub, lang)}</div>
              <div style={sx("font-size:12.5px;color:var(--text-body);line-height:1.45")}>{tx(poi.tip, lang)}</div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${poi.lat},${poi.lng}&travelmode=walking`}
                target="_blank"
                rel="noreferrer"
                style={sx("margin-top:4px;font-size:12px;font-weight:700;color:var(--color-accent);text-decoration:none")}
              >
                🌍 {pk({ tr: "Google Haritalar ile Yürü ↗", en: "Walk with Google Maps ↗" }, lang)}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Bazaar Etiquette (from D.KNOW) */}
      <section style={sx("margin-top:28px")}>
        <h2 className="han-display" style={sx("font-size:22px;font-weight:700;color:var(--text-heading);margin:0")}>
          {pk({ tr: "Çarşıda Bilmeniz Gerekenler", en: "Bazaar Etiquette & Local Tips" }, lang)}
        </h2>
        <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:14px;margin-top:14px")}>
          {(D.KNOW || []).map((k, idx) => (
            <div
              key={idx}
              style={sx("border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);padding:18px")}
            >
              <div style={sx("display:flex;align-items:center;gap:10px")}>
                <span style={sx(medStyle(String(k.tone || "primary"), 36))}>
                  <Icon name={String(k.icon || "compass")} size={18} />
                </span>
                <div style={sx("font-size:15px;font-weight:800;color:var(--text-heading)")}>{tx(k, lang)}</div>
              </div>
              <p style={sx("font-size:13.5px;color:var(--text-body);margin:10px 0 0;line-height:1.5")}>{loc(k, "body", lang)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Venue Detail & Contact Drawer */}
      <Drawer
        open={Boolean(activeVenue)}
        onClose={() => setActiveVenue(null)}
        title={activeVenue?.name || ""}
        subtitle={activeVenue ? `${activeVenue.area} · ${activeVenue.hours}` : ""}
        size="sm"
      >
        {activeVenue && (
          <div style={sx("display:grid;gap:12px")}>
            <p style={sx("font-size:13.5px;color:var(--text-body);margin:0;line-height:1.5")}>
              {activeVenue.summary[lang] || activeVenue.summary.tr}
            </p>
            {activeVenue.perk && (
              <div style={sx("padding:10px 12px;border-radius:10px;background:var(--color-accent-soft);color:var(--color-accent-accent);font-size:13px;font-weight:700")}>
                ⭐ {activeVenue.perk[lang] || activeVenue.perk.tr}
              </div>
            )}
            <div style={sx("display:flex;gap:8px;flex-wrap:wrap")}>
              <Button
                color="accent"
                size="md"
                onClick={() => {
                  const item = { id: "v_" + activeVenue.id + "_" + Date.now(), name: activeVenue.name, qty: "1", target: "" };
                  save({ buyList: (state.buyList || []).concat([item]) });
                  toast(pk({ tr: `${activeVenue.name} rotaya eklendi`, en: "Added to route" }, lang));
                  setActiveVenue(null);
                }}
              >
                {pk({ tr: "+ Gün Rotasına Ekle", en: "+ Add to Day Plan" }, lang)}
              </Button>
              {activeVenue.tel && (
                <a href={`tel:${activeVenue.tel.replace(/\s+/g, "")}`} style={sx("text-decoration:none")}>
                  <Button variant="outline" color="primary" size="md" iconStart="phone">
                    {activeVenue.tel}
                  </Button>
                </a>
              )}
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${activeVenue.lat},${activeVenue.lng}&travelmode=walking`}
                target="_blank"
                rel="noreferrer"
                style={sx("text-decoration:none")}
              >
                <Button variant="light" color="primary" size="md">
                  🌍 {pk({ tr: "Google Maps ile Yürü ↗", en: "Walk ↗" }, lang)}
                </Button>
              </a>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
