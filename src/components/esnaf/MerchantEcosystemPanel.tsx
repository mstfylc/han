"use client";

import { useState } from "react";

import * as AD from "@/data/han-admin";
import type { Lang, ShopRecord } from "@/data/types";
import { Button, Input, Textarea } from "@/ds";
import { getActiveCampaigns } from "@/lib/ecosystem";
import { compressImageFile } from "@/lib/media-compress";
import { sx } from "@/lib/sx";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface MerchantEcosystemPanelProps {
  record: ShopRecord;
  lang: Lang;
  onToast: (msg: string) => void;
}

export function MerchantEcosystemPanel({ record, lang, onToast }: MerchantEcosystemPanelProps) {
  const [cmpTitle, setCmpTitle] = useState("");
  const [cmpSub, setCmpSub] = useState("");
  const [cmpDays, setCmpDays] = useState(7);

  const [shelfDesc, setShelfDesc] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [shelfUrl, setShelfUrl] = useState<string | null>(null);
  const [translated, setTranslated] = useState<{ tr: string; en: string; ru: string; ar: string } | null>(null);

  const publishQuickCampaign = () => {
    const title = cmpTitle.trim();
    if (!title) {
      onToast(pk({ tr: "Kampanya başlığı yazın", en: "Enter a campaign headline" }, lang));
      return;
    }
    const existing = getActiveCampaigns();
    const myActive = existing.filter((c) => c.store === (record.curated || record.id));
    if (myActive.length >= 3) {
      onToast(pk({ tr: "Bir dükkân aynı anda en fazla 3 aktif kampanya açabilir.", en: "Max 3 active campaigns allowed per shop." }, lang));
      return;
    }
    const clampedDays = Math.max(1, Math.min(30, cmpDays));
    const id = "mcmp_" + Date.now();
    AD.addContent("camps", {
      id,
      area: record.semt || "tahtakale",
      store: record.curated || record.id,
      tone: "accent",
      tagTr: "Esnaf Fırsatı",
      tagEn: "Merchant Deal",
      tr: title,
      en: title,
      subTr: cmpSub.trim() || `${record.name} · Doğrudan esnaf duyurusu`,
      subEn: cmpSub.trim() || `${record.name} · Direct merchant offer`,
      untilTr: `${clampedDays} gün geçerli`,
      untilEn: `${clampedDays} days left`,
      tier: "merchant",
    });
    setCmpTitle("");
    setCmpSub("");
    onToast(pk({ tr: `Kampanya ${clampedDays} günlüğüne /kampanyalar ekranına eklendi!`, en: "Campaign published live!" }, lang));
  };

  const uploadShelfPhotoToR2 = async (file: File) => {
    setUploadLoading(true);
    try {
      const compressed = await compressImageFile(file);
      const fd = new FormData();
      fd.append("file", compressed);
      fd.append("scope", "shelf");
      const r = await fetch("/api/media/upload", { method: "POST", body: fd });
      const d = r.ok ? await r.json() : null;
      if (d?.ok && d.url) {
        setShelfUrl(d.url);
        onToast(pk({ tr: `Raf karesi Cloudflare R2'ye yüklendi (${d.storage})`, en: `Shelf snap uploaded (${d.storage})` }, lang));
      } else {
        onToast(pk({ tr: "Fotoğraf yüklenemedi, dosya boyutunu kontrol edin.", en: "Upload failed" }, lang));
      }
    } catch {
      onToast(pk({ tr: "Yükleme sırasında bağlantı hatası", en: "Upload network error" }, lang));
    } finally {
      setUploadLoading(false);
    }
  };

  const generate4LangShowcase = async () => {
    const text = shelfDesc.trim();
    if (!text) {
      onToast(pk({ tr: "Kısa bir ürün/raf açıklaması yazın", en: "Enter a short product note" }, lang));
      return;
    }
    setAiLoading(true);
    try {
      const r = await fetch("/api/ai/voice-catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: `${record.name} (Kat ${record.floor}, Kapı ${record.door}): ${text}`,
          lang,
        }),
      });
      const d = r.ok ? await r.json() : null;
      if (d?.ok && d.draft) {
        setTranslated({
          tr: d.draft.descTr || text,
          en: d.draft.descEn || text,
          ru: d.draft.descRu || text,
          ar: d.draft.descAr || text,
        });
        onToast(pk({ tr: "Gemini AI 4 dilde vitrin metnini hazırladı!", en: "4-language showcase copy ready!" }, lang));
      } else {
        onToast(pk({ tr: "AI servisi şu an yanıt veremedi.", en: "AI service unavailable" }, lang));
      }
    } catch {
      onToast(pk({ tr: "AI isteği tamamlanamadı.", en: "AI request failed" }, lang));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      data-merchant-ecosystem="1"
      style={sx(
        "margin-top:16px;padding:18px 20px;border-radius:var(--radius-card, 18px);border:1.5px solid var(--color-primary);background:var(--surface-card);box-shadow:var(--shadow-card);display:grid;gap:16px",
      )}
    >
      <div>
        <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
          {pk({ tr: "60 SANİYELİK ESNAF YAYINCISI", en: "60-SECOND MERCHANT PUBLISHER" }, lang)}
        </div>
        <h3 className="han-display" style={sx("font-size:20px;font-weight:700;color:var(--text-heading);margin:3px 0 0")}>
          {pk({ tr: "30 sn Hızlı Kampanya & 20 sn 4 Dilli Raf Vitrini", en: "30s Quick Campaign & 20s 4-Lang Shelf Showcase" }, lang)}
        </h3>
      </div>

      <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:16px")}>
        {/* 30s Quick Campaign Publisher */}
        <div style={sx("padding:14px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-muted);display:grid;gap:10px")}>
          <div style={sx("font-size:13.5px;font-weight:800;color:var(--text-heading)")}>
            ⚡ {pk({ tr: "30 Saniyede Kampanya Aç (Maks. 3 aktif / 30 gün)", en: "30s Campaign Publisher (Max 3 active / 30d)" }, lang)}
          </div>
          <Input
            size="sm"
            value={cmpTitle}
            onChange={(e) => setCmpTitle(e.target.value)}
            placeholder={pk({ tr: "Başlık: Örn. 316L Çelik Küpe Kolisinde %15 İndirim", en: "Headline: e.g. 15% Off Steel Earring Cartons" }, lang)}
            aria-label={pk({ tr: "Kampanya başlığı", en: "Campaign headline" }, lang)}
          />
          <Input
            size="sm"
            value={cmpSub}
            onChange={(e) => setCmpSub(e.target.value)}
            placeholder={pk({ tr: "Detay / MOQ (isteğe bağlı)", en: "Condition / MOQ (optional)" }, lang)}
            aria-label={pk({ tr: "Kampanya detayı", en: "Campaign subtitle" }, lang)}
          />
          <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap")}>
            <div style={sx("display:flex;gap:5px")}>
              {[3, 7, 14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setCmpDays(d)}
                  style={sx(
                    "height:28px;padding:0 9px;border-radius:8px;font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid " +
                      (cmpDays === d ? "var(--color-accent);background:var(--color-accent);color:#fff" : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
                  )}
                >
                  {d} gün
                </button>
              ))}
            </div>
            <Button size="sm" color="accent" onClick={publishQuickCampaign}>
              {pk({ tr: "Kampanyayı Yayınla", en: "Publish Deal" }, lang)}
            </Button>
          </div>
        </div>

        {/* 20s AI Showcase + Live Shelf Snap (R2 + Gemini) */}
        <div style={sx("padding:14px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-muted);display:grid;gap:10px")}>
          <div style={sx("font-size:13.5px;font-weight:800;color:var(--text-heading)")}>
            📷 {pk({ tr: "20 sn Canlı Raf Karesi (R2) + Gemini 4 Dil Vitrin", en: "20s Live Shelf Snap (R2) + Gemini 4-Lang Copy" }, lang)}
          </div>
          <Textarea
            rows={2}
            value={shelfDesc}
            onChange={(e) => setShelfDesc(e.target.value)}
            placeholder={pk({ tr: "Örn: Yeni sezon su geçirmez altın kaplama kelepçe bileklik, seri sonu 24'lü tepsi hazır teslim.", en: "Short product / shelf description in Turkish" }, lang)}
            aria-label={pk({ tr: "Raf açıklaması", en: "Shelf description" }, lang)}
          />
          <div style={sx("display:flex;gap:8px;flex-wrap:wrap")}>
            <label style={sx("display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:8px;border:1px solid var(--color-primary);background:var(--surface-card);color:var(--color-primary);font-size:12px;font-weight:700;cursor:pointer")}>
              <span>{uploadLoading ? "⏳ R2..." : pk({ tr: "📷 Raf Karesi Yükle (R2)", en: "📷 Upload Shelf Snap" }, lang)}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                style={sx("display:none")}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadShelfPhotoToR2(f);
                  e.target.value = "";
                }}
              />
            </label>
            <Button size="sm" color="primary" disabled={aiLoading} onClick={() => void generate4LangShowcase()}>
              {aiLoading ? "⏳ Gemini..." : pk({ tr: "✨ 4 Dilde Vitrin Metni Üret", en: "✨ Generate 4-Lang Copy" }, lang)}
            </Button>
          </div>
          {shelfUrl && (
            <div style={sx("font-size:11.5px;font-weight:700;color:var(--color-success-accent)")}>
              ✓ R2 CDN: <a href={shelfUrl} target="_blank" rel="noreferrer">{shelfUrl}</a>
            </div>
          )}
          {translated && (
            <div style={sx("padding:9px 11px;border-radius:10px;background:var(--surface-card);border:1px solid var(--border-default);font-size:11.5px;display:grid;gap:3px")}>
              <div><b>TR:</b> {translated.tr}</div>
              <div><b>EN:</b> {translated.en}</div>
              <div><b>RU:</b> {translated.ru}</div>
              <div><b>AR:</b> {translated.ar}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
