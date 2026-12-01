"use client";

// HAN — Mobil Uygulama & Çevrimdışı PWA Vitrini (/mobil)
// AI Studio Saf Beyaz · İznik & Lal Editoryal Galeri Tasarımı.

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { Lang } from "@/data/types";
import { Button, Icon } from "@/ds";
import { InstallAppSheet } from "@/components/mobile/InstallAppSheet";
import { MobileAppEmulator, type EmuScreen } from "@/components/mobile/MobileAppEmulator";
import { DayBuilderWizard } from "@/components/plan/DayBuilderWizard";
import { pagePad } from "@/lib/layout";
import { sx } from "@/lib/sx";
import { useMobileApp } from "@/lib/useMobileApp";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

const MOBILE_SCREENS: {
  id: EmuScreen;
  icon: string;
  label: Record<string, string>;
  hint: Record<string, string>;
}[] = [
  {
    id: "home",
    icon: "compass",
    label: { tr: "Keşfet (Ana Ekran)", en: "Discover (Home)" },
    hint: {
      tr: "Günü Kur kapsülü, yatay tezgâh/rota karuselleri ve Canlı Yürüyüş Çubuğu",
      en: "Build My Day capsule, swipeable carousels, and Live Walk Bar",
    },
  },
  {
    id: "map",
    icon: "map",
    label: { tr: "Harita & 3 Kademeli Çekmece", en: "Map & 3-State Sheet" },
    hint: {
      tr: "Tam ekran saha haritası, GPS odaklama, servis katmanları ve alt çekmece",
      en: "Full-bleed field map, GPS centering, and swipeable bottom sheet",
    },
  },
  {
    id: "search",
    icon: "magnifier",
    label: { tr: "Ara & Amaç Bulucu", en: "Search & Goal Finder" },
    hint: {
      tr: "Doğal dil & kapı numarasıyla 1.600+ kayıt içinde anında arama",
      en: "Instant intent & door search across 1,600+ verified shop records",
    },
  },
  {
    id: "plan",
    icon: "rocket",
    label: { tr: "Plan & Canlı Yürüyüş", en: "Plan & Live Walk" },
    hint: {
      tr: "Durak sıralama, tek dokunuşla 'Bitti' işaretleme ve yürüme ilerlemesi",
      en: "Stop ordering, one-tap completion, and real-time walk tracker",
    },
  },
  {
    id: "shop",
    icon: "shop",
    label: { tr: "Dükkân Vitrini", en: "Shop Storefront" },
    hint: {
      tr: "Kapı/kat doğrulaması, fiyat aralığı ve han içi yol tarifi",
      en: "Door provenance, pricing, and indoor floor navigation",
    },
  },
  {
    id: "work",
    icon: "building",
    label: { tr: "Esnaf & Han Yönetimi", en: "Merchant & Management" },
    hint: {
      tr: "Santral Han canlı doluluk özeti, 60 sn vitrin ve yönetim kısayolları",
      en: "Live Santral Han occupancy, 60s showcase publisher, and office portal",
    },
  },
];

export default function MobilePwaPage() {
  const { state } = useApp();
  const router = useRouter();
  const { lang } = state;
  const { isInstalled, swActive, canNativeInstall, promptInstall } = useMobileApp();
  const [installOpen, setInstallOpen] = useState(false);
  const [activeScreen, setActiveScreen] = useState<EmuScreen>("home");

  const handleInstallClick = async () => {
    if (canNativeInstall) {
      const res = await promptInstall();
      if (res === "accepted") return;
    }
    setInstallOpen(true);
  };

  return (
    <div style={sx("max-width:1360px;margin:0 auto;" + pagePad(state.vw))}>
      {/* Saf Beyaz Editoryal Başlık */}
      <header style={sx("display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;padding-bottom:20px;border-bottom:1px solid var(--border-default)")}>
        <div style={sx("flex:1;min-width:260px")}>
          <div style={sx("display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;background:var(--color-primary-soft);color:var(--color-primary);font-size:11.5px;font-weight:800")}>
            <span>
              {isInstalled
                ? "✅ Ana Ekranda Kurulu (Standalone)"
                : swActive
                  ? "🟢 Çevrimdışı Önbellek Hazır (SW)"
                  : "📲 HAN Mobil Uygulama & PWA"}
            </span>
          </div>
          <h1 className="han-display" style={sx("font-size:clamp(26px, 3.2vw, 38px);font-weight:700;margin:10px 0 6px;color:var(--text-heading);letter-spacing:-.025em")}>
            {pk({ tr: "Taş Hanlarda İnternetsiz Çalışan Mobil Rehber", en: "Offline Mobile Bazaar App Inside Stone Hans" }, lang)}
          </h1>
          <p style={sx("font-size:14.5px;color:var(--text-body);margin:0;max-width:62ch;line-height:1.5")}>
            {pk({
              tr: "Gerçek telefonda buzlu cam alt çubuk, canlı yürüyüş şeridi (LiveWalkBar) ve 3 kademeli harita çekmecesi doğrudan çalışır. Aşağıdan 6 mobil ekranı iOS ve Android üzerinde canlı deneyin.",
              en: "On phones, the frosted bottom dock, LiveWalkBar, and 3-snap map sheet run natively. Try all 6 interactive mobile screens below.",
            }, lang)}
          </p>
        </div>

        <div style={sx("display:flex;gap:8px;flex-wrap:wrap")}>
          <Button color="accent" size="lg" iconStart="download" onClick={() => void handleInstallClick()}>
            {pk({ tr: "Uygulamayı Kur (PWA)", en: "Install App (PWA)" }, lang)}
          </Button>
          <Button variant="outline" color="primary" size="lg" iconStart="map" onClick={() => router.push("/harita")}>
            {pk({ tr: "Canlı 3B Haritayı Aç", en: "Open Live 3D Map" }, lang)}
          </Button>
        </div>
      </header>

      {/* Main Studio Grid: Screen Switcher Cards + Interactive Phone Studio */}
      <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:24px;margin-top:24px;align-items:start")}>
        <div style={sx("display:grid;gap:14px")}>
          <div style={sx("display:grid;gap:8px")}>
            {MOBILE_SCREENS.map((item) => {
              const on = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScreen(item.id)}
                  style={sx(
                    "display:flex;align-items:flex-start;gap:12px;padding:13px 15px;border-radius:14px;border:1px solid " +
                      (on ? "var(--color-primary);background:var(--color-primary-soft)" : "var(--border-default);background:var(--surface-card)") +
                      ";text-align:start;cursor:pointer;font-family:inherit;box-shadow:var(--shadow-card)",
                  )}
                >
                  <span
                    style={sx(
                      "flex:none;width:34px;height:34px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;" +
                        (on ? "background:var(--color-primary);color:#fff" : "background:var(--surface-muted);color:var(--text-heading)"),
                    )}
                  >
                    <Icon name={item.icon} size={17} />
                  </span>
                  <span style={sx("min-width:0;flex:1")}>
                    <span style={sx("display:block;font-size:14px;font-weight:800;color:var(--text-heading)")}>
                      {item.label[lang] || item.label.tr}
                    </span>
                    <span style={sx("display:block;font-size:12.5px;color:var(--text-muted);margin-top:2px;line-height:1.4")}>
                      {item.hint[lang] || item.hint.tr}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <DayBuilderWizard
            variant="embedded"
            compact
            onCreated={() => router.push("/plan")}
          />

          <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:10px")}>
            {[
              { label: pk({ tr: "🎤 Sesli Kapı Bul", en: "🎤 Voice Door Finder" }, lang), url: "/ara?voice=1" },
              { label: pk({ tr: "📷 Fotoğrafla Ürün Bul", en: "📷 Visual Product Search" }, lang), url: "/ara?visual=1" },
              { label: pk({ tr: "🏢 Santral Han 3B Plan", en: "🏢 Santral Han 3D Plan" }, lang), url: "/yer/santral" },
              { label: pk({ tr: "💱 Canlı TCMB Kur", en: "💱 Live TCMB Rates" }, lang), url: "/arac/doviz" },
            ].map((item) => (
              <button
                key={item.url}
                type="button"
                className="han-card-lift"
                onClick={() => router.push(item.url)}
                style={sx("padding:13px 14px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);font-family:inherit;font-size:13px;font-weight:800;color:var(--text-heading);text-align:start;cursor:pointer")}
              >
                {item.label} →
              </button>
            ))}
          </div>
        </div>

        {/* Soft Studio Canvas */}
        <div
          style={sx(
            "display:flex;justify-content:center;padding:24px 16px;border-radius:var(--radius-card, 18px);background:var(--surface-muted);border:1px solid var(--border-default)",
          )}
        >
          <MobileAppEmulator lang={lang} screen={activeScreen} onScreenChange={setActiveScreen} />
        </div>
      </div>

      <InstallAppSheet
        open={installOpen}
        onClose={() => setInstallOpen(false)}
        lang={lang}
      />
    </div>
  );
}
