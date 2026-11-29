"use client";

import type { Lang } from "@/data/types";
import { Alert, Button, Drawer } from "@/ds";
import { sx } from "@/lib/sx";
import { useMobileApp } from "@/lib/useMobileApp";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface InstallAppSheetProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
}

export function InstallAppSheet({ open, onClose, lang }: InstallAppSheetProps) {
  const { platform, isInstalled, canNativeInstall, swActive, promptInstall } = useMobileApp();

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={pk({ tr: "HAN Mobil Uygulama Kurulumu", en: "Install HAN Mobile App" }, lang)}
      subtitle={pk(
        {
          tr: "Taş hanlarda internet çekmese bile kayıtlı kat planları ve rotanız çevrimdışı açılır.",
          en: "Keep saved floor plans and routes available offline inside stone hans.",
        },
        lang,
      )}
      size="sm"
    >
      <div style={sx("display:grid;gap:12px")}>
        {isInstalled ? (
          <div
            data-pwa-installed="1"
            style={sx(
              "padding:14px 16px;border-radius:14px;background:var(--color-success-soft);border:1px solid var(--color-success);color:var(--color-success-accent)",
            )}
          >
            <div style={sx("font-size:14px;font-weight:800")}>
              ✅ {pk({ tr: "HAN Ana Ekranınızda Kurulu", en: "HAN Is Installed on Your Home Screen" }, lang)}
            </div>
            <div style={sx("font-size:12.5px;margin-top:4px")}>
              {pk(
                {
                  tr: "Tam ekran uygulama modunda çalışıyorsunuz. Santral Han kat planları çevrimdışı önbellekte tutulur.",
                  en: "Running in standalone app mode with offline floor plan cache.",
                },
                lang,
              )}
            </div>
          </div>
        ) : (
          <>
            <div style={sx("display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;background:var(--surface-muted);border:1px solid var(--border-default)")}>
              <span style={sx("font-size:12.5px;font-weight:700;color:var(--text-heading)")}>
                {platform === "ios"
                  ? "iPhone / iPad Safari"
                  : platform === "android"
                    ? "Android Chrome"
                    : pk({ tr: "Masaüstü / Mobil PWA", en: "Desktop / Mobile PWA" }, lang)}
              </span>
              <span style={sx("font-size:11.5px;font-weight:800;color:var(--color-primary)")}>
                {swActive ? "🟢 SW Hazır" : "📲 PWA Hazır"}
              </span>
            </div>

            {canNativeInstall ? (
              <Button
                color="accent"
                variant="solid"
                size="lg"
                fullWidth
                iconStart="download"
                onClick={() => void promptInstall()}
              >
                {pk({ tr: "Tek Dokunuşla Ana Ekrana Ekle", en: "Install App in One Tap" }, lang)}
              </Button>
            ) : (
              <div style={sx("display:grid;gap:8px")}>
                <div style={sx("padding:12px;border-radius:12px;border:1px solid var(--border-strong);background:var(--surface-card)")}>
                  <div style={sx("font-size:12px;font-weight:800;color:var(--color-primary)")}>
                    {pk({ tr: "ADIM 1", en: "STEP 1" }, lang)}
                  </div>
                  <div style={sx("font-size:13px;font-weight:700;color:var(--text-heading);margin-top:2px")}>
                    {platform === "ios"
                      ? pk({ tr: "Safari altındaki Paylaş (↑) simgesine dokunun", en: "Tap Share (↑) at the bottom of Safari" }, lang)
                      : pk({ tr: "Tarayıcı sağ üst (⋮) menüsünü açın", en: "Open the browser menu (⋮)" }, lang)}
                  </div>
                </div>
                <div style={sx("padding:12px;border-radius:12px;border:1px solid var(--border-strong);background:var(--surface-card)")}>
                  <div style={sx("font-size:12px;font-weight:800;color:var(--color-accent)")}>
                    {pk({ tr: "ADIM 2", en: "STEP 2" }, lang)}
                  </div>
                  <div style={sx("font-size:13px;font-weight:700;color:var(--text-heading);margin-top:2px")}>
                    {pk(
                      {
                        tr: "'Ana Ekrana Ekle' (veya 'Uygulamayı Yükle') seçeneğini onaylayın.",
                        en: "Tap 'Add to Home Screen' (or 'Install App') to finish.",
                      },
                      lang,
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <Alert color="info" variant="light">
          {pk(
            {
              tr: "Kurulum 0 MB mağaza indirmesi gerektirir; Santral Han A–B–C–D kat planları ve son gün planınız çevrimdışı kalır.",
              en: "Zero app-store download required; Santral Han floor plans and your latest plan stay available offline.",
            },
            lang,
          )}
        </Alert>
      </div>
    </Drawer>
  );
}
