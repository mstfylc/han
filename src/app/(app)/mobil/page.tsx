"use client";

// HAN — Mobil Uygulama & Çevrimdışı PWA Vitrini (/mobil).
// Pairs the live PWA installer sheet, interactive zero-iframe MobileAppEmulator,
// and embedded 2-step DayBuilderWizard.

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { Lang } from "@/data/types";
import { Button } from "@/ds";
import { InstallAppSheet } from "@/components/mobile/InstallAppSheet";
import { MobileAppEmulator } from "@/components/mobile/MobileAppEmulator";
import { DayBuilderWizard } from "@/components/plan/DayBuilderWizard";
import { pagePad } from "@/lib/layout";
import { sx } from "@/lib/sx";
import { useMobileApp } from "@/lib/useMobileApp";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export default function MobilePwaPage() {
  const { state } = useApp();
  const router = useRouter();
  const { lang } = state;
  const { isInstalled, swActive, canNativeInstall, promptInstall } = useMobileApp();
  const [installOpen, setInstallOpen] = useState(false);

  const handleInstallClick = async () => {
    if (canNativeInstall) {
      const res = await promptInstall();
      if (res === "accepted") return;
    }
    setInstallOpen(true);
  };

  return (
    <div style={sx("max-width:1360px;margin:0 auto;" + pagePad(state.vw))}>
      {/* PWA Install Hero */}
      <section
        style={sx(
          "border-radius:var(--radius-card, 18px);padding:24px 26px;background:var(--surface-brand, #102030);color:#fff;box-shadow:var(--shadow-float);display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap",
        )}
      >
        <div style={sx("flex:1;min-width:250px")}>
          <div style={sx("display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.14);font-size:11.5px;font-weight:800")}>
            <span>
              {isInstalled
                ? "✅ Ana Ekranda Kurulu (Standalone)"
                : swActive
                  ? "🟢 Çevrimdışı Önbellek Hazır (SW)"
                  : "📲 Kurulabilir Mobil PWA"}
            </span>
          </div>
          <h1 className="han-display" style={sx("font-size:clamp(24px, 3vw, 34px);font-weight:700;margin:10px 0 6px;color:#fff")}>
            {pk({ tr: "HAN Mobil — Taş Hanlarda İnternetsiz Kat Planı", en: "HAN Mobile — Offline Floor Plans Inside Stone Hans" }, lang)}
          </h1>
          <p style={sx("font-size:14px;color:rgba(255,255,255,.84);margin:0;max-width:60ch;line-height:1.5")}>
            {pk({
              tr: "Gerçek telefonda buzlu cam alt çubuk, canlı yürüyüş şeridi (LiveWalkBar) ve 3 kademeli harita çekmecesi doğrudan çalışır; buradan tüm mobil akışı iOS ve Android üzerinde test edebilirsiniz.",
              en: "On phones, frosted bottom dock, LiveWalkBar and 3-snap map sheets run natively; preview all 6 mobile screens here in iOS & Android frames.",
            }, lang)}
          </p>
        </div>

        <div style={sx("display:flex;flex-direction:column;gap:8px;min-width:210px")}>
          <Button color="accent" size="lg" iconStart="download" onClick={() => void handleInstallClick()}>
            {pk({ tr: "📲 Uygulamayı Kur (PWA)", en: "📲 Install App (PWA)" }, lang)}
          </Button>
          <Button
            variant="outline"
            color="secondary"
            size="md"
            style={{ color: "#fff", borderColor: "rgba(255,255,255,0.42)", background: "rgba(255,255,255,0.10)" }}
            onClick={() => router.push("/harita")}
          >
            {pk({ tr: "🗺️ Canlı 3B Haritayı Aç", en: "🗺️ Open Live 3D Map" }, lang)}
          </Button>
        </div>
      </section>

      {/* Main Split: Interactive Emulator + Embedded 2-Step Day Builder */}
      <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:24px;margin-top:24px;align-items:start")}>
        <div style={sx("display:flex;justify-content:center")}>
          <MobileAppEmulator lang={lang} />
        </div>

        <div style={sx("display:grid;gap:16px")}>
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
                style={sx("padding:14px 15px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);font-family:inherit;font-size:13.5px;font-weight:800;color:var(--text-heading);text-align:start;cursor:pointer")}
              >
                {item.label} →
              </button>
            ))}
          </div>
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
