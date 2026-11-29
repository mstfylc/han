"use client";

import { useMemo } from "react";

import * as D from "@/data/han-data";
import * as SC from "@/data/han-scale";
import type { Currency, Lang, Mode } from "@/data/types";
import { Button, Icon } from "@/ds";
import { ImageSlot } from "@/components/ImageSlot";
import { QUICK_MOBILE_GOALS, type QuickPlanGoal } from "@/lib/ecosystem";
import { convert } from "@/lib/i18n";
import { priceOf, storePhoto, whereOf } from "@/lib/shop";
import { sx } from "@/lib/sx";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface BenchShowcaseProps {
  section: "bench" | "routes" | "hidden";
  lang: Lang;
  mode: Mode;
  currency: Currency;
  onAddBenchToRoute?: (storeName: string, storeId: string) => void;
  onOpenStore?: (storeId: string) => void;
  onRequestQuote?: (storeName: string) => void;
  onStartRoute?: (goal: QuickPlanGoal) => void;
  onOpenPoiMap?: (placeOrPoiUrl: string) => void;
}

const HIDDEN_CORNERS = [
  {
    id: "buyukyeni",
    badge: { tr: "1764 · İki Taş Avlu", en: "1764 · Twin Stone Courtyards", ru: "1764 · Два каменных двора", ar: "١٧٦٤ · فناءان حجريان" },
    title: { tr: "Büyük Yeni Han Revak Kahvesi", en: "Büyük Yeni Han Colonnade Coffee", ru: "Кофе в Бююк Ени Хане", ar: "قهوة رواق بويوك يني خان" },
    sub: { tr: "Gümüş ustaları arasında gürültüden uzak nefes molası", en: "Quiet courtyard break among traditional silversmiths", ru: "Тихий дворик среди серебряных мастеров", ar: "استراحة هادئة بين صاغة الفضة" },
    photo: "/assets/editorial-avlu.jpg",
    url: "/yer/buyukyeni",
  },
  {
    id: "kurkcu",
    badge: { tr: "1467 · Fatih Dönemi", en: "1467 · Oldest Han", ru: "1467 · Древнейший хан", ar: "١٤٦٧ · أقدم خان" },
    title: { tr: "Kürkçü Han Tekstil & Çeyiz Avlusu", en: "Kürkçü Han Cotton & Dowry Courtyard", ru: "Кюркчю Хан: текстиль", ar: "فناء كوركجو خان للمنسوجات" },
    sub: { tr: "Denizli ve Bursa dokuma tezgâhlarının kapı arkası depoları", en: "Direct loom showrooms tucked under brick arches", ru: "Ткацкие шоурумы под старинными сводами", ar: "صالات عرض الأنسجة تحت القباب التاريخية" },
    photo: "/assets/editorial-tekstil.jpg",
    url: "/yer/kurkcu",
  },
  {
    id: "misir_arka",
    badge: { tr: "1660 · Has Baharat", en: "1660 · Fresh Spices", ru: "1660 · Свежие специи", ar: "١٦٦٠ · توابل طازجة" },
    title: { tr: "Hasırcılar & Mısır Çarşısı Arka Sokağı", en: "Hasırcılar & Spice Bazaar Back Alley", ru: "Задняя улица специй", ar: "زقاق سوق التوابل الخلفي" },
    sub: { tr: "İran safranı, sumak ve kurutmalık baharatların toptan durağı", en: "Authentic saffron, sumac and artisan spice merchants", ru: "Настоящий шафран и пряности без туристической наценки", ar: "الزعفران الأصلي والتوابل بأسعار السوق" },
    photo: "/assets/editorial-baharat.jpg",
    url: "/harita?poi=mola",
  },
];

export function BenchShowcase({
  section,
  lang,
  mode,
  currency,
  onAddBenchToRoute,
  onOpenStore,
  onRequestQuote,
  onStartRoute,
  onOpenPoiMap,
}: BenchShowcaseProps) {
  const verifiedStores = useMemo(
    () => D.STORES.filter((s) => s.verified).slice(0, 4),
    [],
  );

  if (section === "bench") {
    return (
      <section style={sx("margin-top:32px")}>
        <div style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap")}>
          <div>
            <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
              {pk({ tr: "TEZGÂH VİTRİNİ · DOĞRULANMIŞ ESNAF", en: "BENCH SHOWCASE · VERIFIED TRADERS" }, lang)}
            </div>
            <h2 className="han-display" style={sx("font-size:clamp(22px, 2.5vw, 28px);font-weight:700;color:var(--text-heading);margin:4px 0 0")}>
              {pk({ tr: "Santral Han & Çarşıda Öne Çıkan Tezgâhlar", en: "Featured Showrooms in Santral Han & Bazaar" }, lang)}
            </h2>
          </div>
          <span style={sx("font-size:13px;color:var(--text-muted)")}>
            {pk({ tr: "Gerçek kapı no ve onaylı esnaf beyanlarıyla", en: "Verified door numbers & merchant commitments" }, lang)}
          </span>
        </div>

        <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:16px;margin-top:16px")}>
          {verifiedStores.map((st) => {
            const p = priceOf(st, mode);
            const alt = convert(p.value, lang, currency);
            return (
              <article
                key={String(st.id)}
                className="han-card-lift"
                style={sx(
                  "display:flex;flex-direction:column;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);overflow:hidden",
                )}
              >
                <div style={sx("position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--surface-muted)")}>
                  <ImageSlot
                    src={storePhoto(st)}
                    placeholder={String(st.name)}
                    imgClassName="han-media-zoom"
                    decorative
                  />
                  <span style={sx("position:absolute;top:10px;inset-inline-start:10px;display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px;border-radius:999px;font-size:11px;font-weight:800;background:var(--surface-glass);backdrop-filter:blur(8px);color:var(--color-primary)")}>
                    <Icon name="verify" size={12} /> {pk({ tr: "Onaylı", en: "Verified" }, lang)}
                  </span>
                </div>
                <div style={sx("padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1")}>
                  <div style={sx("font-size:11.5px;font-weight:700;color:var(--color-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                    📍 {whereOf(st, lang)}
                  </div>
                  <h3 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:0;line-height:1.25")}>
                    {String(st.name)}
                  </h3>
                  <div style={sx("font-size:14px;font-weight:800;color:var(--text-heading);font-variant-numeric:tabular-nums")}>
                    {p.label} {alt ? <span style={sx("font-weight:500;color:var(--text-muted);font-size:12px")}>({alt})</span> : null}
                  </div>
                  <div style={sx("margin-top:auto;padding-top:10px;display:flex;gap:6px;flex-wrap:wrap")}>
                    <Button size="sm" color="primary" variant="solid" onClick={() => onOpenStore?.(String(st.id))}>
                      {pk({ tr: "Dükkânı Aç", en: "Open Shop" }, lang)}
                    </Button>
                    <Button size="sm" color="accent" variant="light" onClick={() => onAddBenchToRoute?.(String(st.name), String(st.id))}>
                      {pk({ tr: "+ Rotaya", en: "+ Route" }, lang)}
                    </Button>
                    <Button size="sm" color="primary" variant="outline" onClick={() => onRequestQuote?.(String(st.name))}>
                      {pk({ tr: "Teklif", en: "Quote" }, lang)}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  if (section === "routes") {
    return (
      <section style={sx("margin-top:32px")}>
        <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-primary)")}>
          {pk({ tr: "YOKUŞ AŞAĞI HAZIR ROTALAR", en: "DOWNHILL READY ROUTES" }, lang)}
        </div>
        <h2 className="han-display" style={sx("font-size:clamp(22px, 2.5vw, 28px);font-weight:700;color:var(--text-heading);margin:4px 0 0")}>
          {pk({ tr: "Tek Dokunuşla Başlatılabilen Çarşı Yürüyüşleri", en: "One-Tap Curated Bazaar Walks" }, lang)}
        </h2>
        <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:16px;margin-top:16px")}>
          {QUICK_MOBILE_GOALS.map((goal, idx) => {
            const covers = [
              "/assets/editorial-bijuteri.jpg",
              "/assets/editorial-tekstil.jpg",
              "/assets/editorial-elektronik.jpg",
              "/assets/editorial-avlu.jpg",
            ];
            return (
              <article
                key={goal.id}
                className="han-card-lift"
                style={sx(
                  "display:flex;flex-direction:column;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);overflow:hidden",
                )}
              >
                <div style={sx("position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--surface-muted)")}>
                  <ImageSlot src={covers[idx % covers.length]} placeholder={goal.title[lang] || goal.title.tr} imgClassName="han-media-zoom" decorative />
                  <span style={sx("position:absolute;top:10px;inset-inline-start:10px;height:24px;padding:0 10px;border-radius:999px;display:inline-flex;align-items:center;font-size:11px;font-weight:800;background:var(--color-primary);color:#fff")}>
                    {goal.hours} {pk({ tr: "saat", en: "hrs" }, lang)} · {goal.stops.length} {pk({ tr: "durak", en: "stops" }, lang)}
                  </span>
                </div>
                <div style={sx("padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1")}>
                  <h3 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:0")}>
                    {goal.title[lang] || goal.title.tr}
                  </h3>
                  <p style={sx("font-size:13px;color:var(--text-muted);margin:0;line-height:1.45")}>
                    {goal.sub[lang] || goal.sub.tr}
                  </p>
                  <div style={sx("margin-top:auto;padding-top:10px")}>
                    <Button size="sm" color="accent" variant="solid" fullWidth iconStart="rocket" onClick={() => onStartRoute?.(goal)}>
                      {pk({ tr: "Bu Rotayı Başlat", en: "Start This Route" }, lang)}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section style={sx("margin-top:32px")}>
      <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
        {pk({ tr: "KEŞİF · TAŞ AVLULAR & GİZLİ NOKTALAR", en: "DISCOVERY · STONE COURTYARDS & HIDDEN GEMS" }, lang)}
      </div>
      <h2 className="han-display" style={sx("font-size:clamp(22px, 2.5vw, 28px);font-weight:700;color:var(--text-heading);margin:4px 0 0")}>
        {pk({ tr: "Bilinenin Dışındaki Tarihi Hanlar ve Mola Noktaları", en: "Off-the-Main-Aisle Courtyards & Quiet Corners" }, lang)}
      </h2>
      <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:16px;margin-top:16px")}>
        {HIDDEN_CORNERS.map((item) => (
          <article
            key={item.id}
            className="han-card-lift"
            style={sx(
              "display:flex;flex-direction:column;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);overflow:hidden",
            )}
          >
            <div style={sx("position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--surface-muted)")}>
              <ImageSlot src={item.photo} placeholder={item.title[lang] || item.title.tr} imgClassName="han-media-zoom" decorative />
              <span style={sx("position:absolute;top:10px;inset-inline-start:10px;height:24px;padding:0 10px;border-radius:999px;display:inline-flex;align-items:center;font-size:11px;font-weight:800;background:var(--surface-brand);color:#fff")}>
                {item.badge[lang] || item.badge.tr}
              </span>
            </div>
            <div style={sx("padding:15px 16px;display:flex;flex-direction:column;gap:6px;flex:1")}>
              <h3 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:0")}>
                {item.title[lang] || item.title.tr}
              </h3>
              <p style={sx("font-size:13px;color:var(--text-muted);margin:0;line-height:1.45")}>
                {item.sub[lang] || item.sub.tr}
              </p>
              <div style={sx("margin-top:auto;padding-top:10px")}>
                <Button size="sm" color="primary" variant="outline" iconStart="pin" onClick={() => onOpenPoiMap?.(item.url)}>
                  {pk({ tr: "Haritada & Kat Planında Gör", en: "View on Map & Floor Plan" }, lang)}
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
