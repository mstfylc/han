"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import * as D from "@/data/han-data";
import * as SC from "@/data/han-scale";
import type { Lang } from "@/data/types";
import { Button, Icon } from "@/ds";
import { ImageSlot } from "@/components/ImageSlot";
import { MapBottomSheet } from "@/components/mobile/MapBottomSheet";
import {
  QUICK_MOBILE_GOALS,
  getHanManagementSummary,
} from "@/lib/ecosystem";
import { tx } from "@/lib/i18n";
import {
  computeWalkProgress,
  toggleDoneStop,
  type SheetSnap,
} from "@/lib/mobileState";
import { href } from "@/lib/routes";
import { priceOf, storePhoto, whereOf } from "@/lib/shop";
import { sx } from "@/lib/sx";
import { resolveUniversalIntent } from "@/lib/universalIntent";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export type EmuScreen = "home" | "map" | "search" | "plan" | "shop" | "work";
export type EmuOs = "ios" | "android";

export interface MobileAppEmulatorProps {
  lang: Lang;
  screen?: EmuScreen;
  onScreenChange?: (screen: EmuScreen) => void;
}

export function MobileAppEmulator({ lang, screen: controlledScreen, onScreenChange }: MobileAppEmulatorProps) {
  const { state, save, toast } = useApp();
  const router = useRouter();
  const [os, setOs] = useState<EmuOs>("ios");
  const [internalScreen, setInternalScreen] = useState<EmuScreen>("home");
  const screen = controlledScreen ?? internalScreen;
  const setScreen = (next: EmuScreen) => {
    setInternalScreen(next);
    onScreenChange?.(next);
  };
  const [mapSnap, setMapSnap] = useState<SheetSnap>("half");
  const [q, setQ] = useState("");
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    String(D.STORES[0]?.id || "roza"),
  );
  const [overlaySheet, setOverlaySheet] = useState<"install" | "door" | null>(null);

  const stores = useMemo(() => D.STORES.filter((s) => s.verified).slice(0, 8), []);
  const selectedStore = useMemo(
    () => stores.find((s) => String(s.id) === selectedStoreId) || stores[0],
    [stores, selectedStoreId],
  );

  const searchHits = useMemo(() => {
    const nq = q.trim().toLocaleLowerCase("tr");
    if (!nq) return stores.slice(0, 4);
    return D.STORES.filter((s) =>
      String(s.name || "").toLocaleLowerCase("tr").includes(nq),
    ).slice(0, 5);
  }, [q, stores]);

  const activeTrip = useMemo(
    () => (state.trips || []).find((t) => t.id === state.tripId) || (state.trips || [])[0] || null,
    [state.trips, state.tripId],
  );
  const planStops = activeTrip?.items?.length
    ? activeTrip.items
    : QUICK_MOBILE_GOALS[0].stops.map((s, i) => ({ id: "demo_" + i, name: s.name }));
  const doneIds = activeTrip?.done || [];
  const walkProgress = useMemo(() => computeWalkProgress(planStops, doneIds), [planStops, doneIds]);

  const santralSummary = useMemo(() => getHanManagementSummary("santral"), []);
  const bezelWidth = os === "ios" ? "390px" : "412px";

  const launchGoalInEmu = (idx: number) => {
    const g = QUICK_MOBILE_GOALS[idx] || QUICK_MOBILE_GOALS[0];
    const tripId = "emu_" + Date.now();
    const newTrip = {
      id: tripId,
      name: tx(g.title, lang),
      day: "today",
      start: 10,
      hours: g.hours,
      intent: (g.mode === "toptan" ? "is" : "gez") as "is" | "gez",
      carry: "el",
      items: g.stops.map((s, i) => ({ id: `${tripId}_${i}`, name: s.name, qty: s.qty, target: s.target || "" })),
      done: [],
      phase: "rota" as const,
    };
    save({
      mode: g.mode,
      trips: [newTrip, ...(state.trips || []).slice(0, 4)],
      tripId,
      buyList: newTrip.items,
    });
    setScreen("plan");
    toast(pk({ tr: `${tx(g.title, lang)} başlatıldı`, en: "Route started" }, lang));
  };

  const toggleEmuStopDone = (stopId: string) => {
    const nextDone = toggleDoneStop(doneIds, stopId);
    if (activeTrip) {
      save({
        trips: (state.trips || []).map((t) =>
          t.id === activeTrip.id ? { ...t, done: nextDone } : t,
        ),
      });
    } else {
      const tripId = "emu_" + Date.now();
      save({
        trips: [
          {
            id: tripId,
            name: tx(QUICK_MOBILE_GOALS[0].title, lang),
            day: "today",
            start: 10,
            hours: 3,
            intent: "is",
            carry: "el",
            items: planStops,
            done: nextDone,
            phase: "yuruyus",
          },
        ],
        tripId,
      });
    }
  };

  return (
    <div style={sx("display:flex;flex-direction:column;align-items:center;gap:12px;width:100%")}>
      {/* Frame Switcher: iOS 390px vs Android 412px */}
      <div style={sx("display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center")}>
        <div style={sx("display:inline-flex;padding:3px;border-radius:999px;background:var(--surface-muted);border:1px solid var(--border-strong)")}>
          {(
            [
              ["ios", "iOS 17 · 390px"],
              ["android", "Android · 412px"],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setOs(id)}
              style={sx(
                "height:30px;padding:0 12px;border-radius:999px;border:0;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;" +
                  (os === id
                    ? "background:var(--color-primary);color:#fff"
                    : "background:transparent;color:var(--text-muted)"),
              )}
            >
              {lbl}
            </button>
          ))}
        </div>
        <Button size="sm" variant="outline" color="primary" onClick={() => setOverlaySheet("door")}>
          {pk({ tr: "Kapı QR Önizle", en: "Door QR" }, lang)}
        </Button>
        <Button size="sm" variant="light" color="accent" onClick={() => setOverlaySheet("install")}>
          {pk({ tr: "Kurulum Rehberi", en: "Install Guide" }, lang)}
        </Button>
      </div>

      {/* Zero-Iframe Native React Phone Frame */}
      <div
        data-mobile-emulator={os}
        style={{
          width: bezelWidth,
          maxWidth: "100%",
          height: "680px",
          borderRadius: os === "ios" ? "40px" : "28px",
          border: "8px solid #111315",
          background: "var(--surface-page)",
          boxShadow: "var(--shadow-float)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Top Phone Status Bar & Notch (Saf Beyaz Galeri) */}
        <div
          style={sx(
            "flex:none;height:36px;padding:0 16px;background:var(--surface-card);color:var(--text-heading);border-bottom:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;position:relative",
          )}
        >
          <span>09:41</span>
          {os === "ios" ? (
            <span
              aria-hidden="true"
              style={sx("width:88px;height:20px;border-radius:999px;background:#111315")}
            />
          ) : (
            <span
              aria-hidden="true"
              style={sx("width:11px;height:11px;border-radius:999px;background:#111315")}
            />
          )}
          <span>5G · 94%</span>
        </div>

        {/* Active Emulator App Header */}
        <div style={sx("flex:none;padding:8px 10px;background:var(--surface-card);border-bottom:1px solid var(--border-default);display:flex;align-items:center;justify-content:space-between;gap:6px")}>
          <div style={sx("display:flex;align-items:center;gap:5px;flex:none")}>
            <span className="han-display" style={sx("font-size:16px;font-weight:700;color:var(--color-primary)")}>HAN</span>
            <span style={sx("font-size:10px;font-weight:800;padding:2px 6px;border-radius:999px;background:var(--color-accent-soft);color:var(--color-accent)")}>
              {screen.toUpperCase()}
            </span>
          </div>
          <div data-han-nav="1" style={sx("display:flex;gap:3px;overflow-x:auto;max-width:100%;padding-bottom:1px")}>
            {(["home", "map", "search", "plan", "shop", "work"] as EmuScreen[]).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScreen(sc)}
                style={sx(
                  "flex:none;height:23px;padding:0 6px;border-radius:6px;border:1px solid " +
                    (screen === sc ? "var(--color-primary);background:var(--color-primary);color:#fff" : "var(--border-default);background:var(--surface-muted);color:var(--text-muted)") +
                    ";font-family:inherit;font-size:10px;font-weight:700;cursor:pointer",
                )}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        {/* Screen Body */}
        <div style={sx("flex:1;min-height:0;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:12px;position:relative")}>
          {screen === "home" && (
            <>
              <div style={sx("padding:14px;border-radius:16px;background:var(--surface-card);border:1px solid var(--border-strong);box-shadow:var(--shadow-card)")}>
                <div style={sx("font-size:10.5px;font-weight:800;letter-spacing:.08em;color:var(--color-primary)")}>
                  SANTRAL HAN · TAHTAKALE
                </div>
                <div className="han-display" style={sx("font-size:19px;font-weight:700;color:var(--text-heading);margin-top:4px;line-height:1.2")}>
                  {pk({ tr: "Hangi kata, hangi kapıya?", en: "Which floor, which door?" }, lang)}
                </div>
                <div style={sx("display:flex;gap:6px;margin-top:10px")}>
                  <Button size="sm" color="accent" onClick={() => setScreen("plan")}>
                    {pk({ tr: "Rotamı Aç", en: "My Route" }, lang)}
                  </Button>
                  <Button size="sm" variant="outline" color="primary" onClick={() => setScreen("map")}>
                    {pk({ tr: "Harita", en: "Map" }, lang)}
                  </Button>
                </div>
              </div>

              <div>
                <div style={sx("font-size:11.5px;font-weight:800;color:var(--text-muted);margin-bottom:6px")}>
                  {pk({ tr: "YOKUŞ AŞAĞI ROTALAR", en: "DOWNHILL PRESETS" }, lang)}
                </div>
                <div style={sx("display:flex;gap:8px;overflow-x:auto;padding-bottom:4px")}>
                  {QUICK_MOBILE_GOALS.map((g, idx) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => launchGoalInEmu(idx)}
                      style={sx(
                        "flex:none;width:190px;padding:11px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-card);text-align:start;cursor:pointer;font-family:inherit",
                      )}
                    >
                      <div style={sx("font-size:13px;font-weight:800;color:var(--text-heading)")}>{tx(g.title, lang)}</div>
                      <div style={sx("font-size:11px;color:var(--text-muted);margin-top:3px")}>
                        {g.stops.length} {pk({ tr: "durak", en: "stops" }, lang)} · {g.hours} sa
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={sx("font-size:11.5px;font-weight:800;color:var(--text-muted);margin-bottom:6px")}>
                  {pk({ tr: "TEZGÂH KARUSELİ", en: "BENCH CAROUSEL" }, lang)}
                </div>
                <div style={sx("display:grid;grid-template-columns:1fr 1fr;gap:8px")}>
                  {stores.slice(0, 4).map((st) => (
                    <button
                      key={String(st.id)}
                      type="button"
                      onClick={() => {
                        setSelectedStoreId(String(st.id));
                        setScreen("shop");
                      }}
                      style={sx("padding:0;border-radius:12px;border:1px solid var(--border-strong);background:var(--surface-card);overflow:hidden;text-align:start;cursor:pointer;font-family:inherit")}
                    >
                      <div style={sx("height:72px;background:var(--surface-muted)")}>
                        <ImageSlot src={storePhoto(st)} placeholder={String(st.name)} decorative />
                      </div>
                      <div style={sx("padding:7px 8px")}>
                        <div style={sx("font-size:12px;font-weight:800;color:var(--text-heading);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                          {String(st.name)}
                        </div>
                        <div style={sx("font-size:10.5px;color:var(--color-primary)")}>
                          {priceOf(st, state.mode).label}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {screen === "map" && (
            <div style={sx("display:flex;flex-direction:column;height:100%;margin:-12px;background:var(--surface-muted)")}>
              <div style={sx("flex:1;padding:14px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(160deg, var(--color-primary-soft) 0%, var(--surface-muted) 100%)")}>
                <div style={sx("display:flex;justify-content:space-between;align-items:center")}>
                  <span style={sx("font-size:12px;font-weight:800;color:var(--color-primary)")}>📍 39 HAN · 14.972 BİRİM</span>
                  <Button size="sm" color="primary" variant="outline" onClick={() => router.push("/harita")}>
                    {pk({ tr: "Tam Harita ↗", en: "Full Map ↗" }, lang)}
                  </Button>
                </div>
                <div style={sx("display:flex;gap:6px;flex-wrap:wrap")}>
                  {SC.PLACES.slice(0, 4).map((p) => (
                    <span key={p.id} style={sx("padding:5px 10px;border-radius:999px;background:var(--surface-card);border:1px solid var(--border-strong);font-size:11.5px;font-weight:800;color:var(--text-heading)")}>
                      {p.id === "santral" ? "★ " : ""}
                      {p.name}
                    </span>
                  ))}
                </div>
              </div>

              <MapBottomSheet
                title={pk({ tr: "Yakındaki Hanlar", en: "Nearby Hans" }, lang)}
                subtitle={pk({ tr: "Tutamaca dokunun (peek/half/full)", en: "Tap handle to cycle" }, lang)}
                badge="3 kademe"
                snap={mapSnap}
                onSnapChange={setMapSnap}
              >
                <div style={sx("display:grid;gap:6px")}>
                  {SC.PLACES.slice(0, 6).map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => router.push(href.place(pl.id))}
                      style={sx("display:flex;align-items:center;justify-content:space-between;padding:9px 11px;border-radius:10px;border:1px solid var(--border-default);background:var(--surface-muted);font-family:inherit;text-align:start;cursor:pointer")}
                    >
                      <span style={sx("font-size:12.5px;font-weight:800;color:var(--text-heading)")}>{pl.name}</span>
                      <span style={sx("font-size:11.5px;font-weight:700;color:var(--color-primary)")}>{pl.units} birim →</span>
                    </button>
                  ))}
                </div>
              </MapBottomSheet>
            </div>
          )}

          {screen === "search" && (
            <>
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={pk({ tr: "Ürün, kapı no (228) veya dükkân ara...", en: "Search shop, item or door no..." }, lang)}
                className="mtinput mtinput--sm"
              />
              {q.trim().length >= 3 && (
                <button
                  type="button"
                  onClick={() => router.push(resolveUniversalIntent(q).href)}
                  style={sx("padding:8px 10px;border-radius:10px;border:1px solid var(--color-accent);background:var(--color-accent-soft);color:var(--color-accent-accent);font-family:inherit;font-size:12px;font-weight:800;text-align:start;cursor:pointer")}
                >
                  ⚡ {resolveUniversalIntent(q).label[lang] || resolveUniversalIntent(q).label.tr} →
                </button>
              )}
              <div style={sx("display:grid;gap:8px")}>
                {searchHits.map((st) => (
                  <button
                    key={String(st.id)}
                    type="button"
                    onClick={() => {
                      setSelectedStoreId(String(st.id));
                      setScreen("shop");
                    }}
                    style={sx("display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;border:1px solid var(--border-default);background:var(--surface-card);text-align:start;cursor:pointer;font-family:inherit")}
                  >
                    <div style={sx("width:46px;height:46px;border-radius:9px;overflow:hidden;flex:none;background:var(--surface-muted)")}>
                      <ImageSlot src={storePhoto(st)} placeholder={String(st.name)} decorative />
                    </div>
                    <div style={sx("min-width:0;flex:1")}>
                      <div style={sx("font-size:13px;font-weight:800;color:var(--text-heading)")}>{String(st.name)}</div>
                      <div style={sx("font-size:11.5px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>{whereOf(st, lang)}</div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {screen === "plan" && (
            <>
              <div style={sx("padding:12px;border-radius:14px;background:var(--color-primary-soft);border:1px solid var(--color-primary)")}>
                <div style={sx("font-size:11px;font-weight:800;color:var(--color-primary)")}>
                  {pk({ tr: `YÜRÜYÜŞ İLERLEMESİ · ${walkProgress.doneCount}/${walkProgress.total} (%${walkProgress.pct})`, en: `WALK PROGRESS · ${walkProgress.doneCount}/${walkProgress.total}` }, lang)}
                </div>
                <div style={sx("height:5px;border-radius:999px;background:var(--surface-card);margin-top:6px;overflow:hidden")}>
                  <div style={sx(`height:100%;width:${walkProgress.pct}%;background:var(--color-accent)`)} />
                </div>
              </div>

              <div style={sx("display:grid;gap:8px")}>
                {planStops.map((st, idx) => {
                  const isDone = doneIds.includes(st.id) || doneIds.includes(st.name);
                  return (
                    <div
                      key={st.id}
                      style={sx(
                        "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;border:1px solid " +
                          (isDone ? "var(--color-success);background:var(--color-success-soft)" : "var(--border-default);background:var(--surface-card)"),
                      )}
                    >
                      <div style={sx("min-width:0;flex:1")}>
                        <div style={sx("font-size:13px;font-weight:800;color:var(--text-heading)")}>
                          {idx + 1}. {st.name}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleEmuStopDone(st.id)}
                        style={sx(
                          "height:28px;padding:0 10px;border-radius:999px;border:0;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;" +
                            (isDone ? "background:var(--color-success);color:#fff" : "background:var(--color-accent);color:#fff"),
                        )}
                      >
                        {isDone ? "✓ Bitti" : "Tamamla"}
                      </button>
                    </div>
                  );
                })}
              </div>
              <Button size="sm" color="primary" variant="outline" fullWidth onClick={() => router.push("/plan")}>
                {pk({ tr: "Tam Zaman Çizelgesini Aç (/plan)", en: "Open Full Plan (/plan)" }, lang)}
              </Button>
            </>
          )}

          {screen === "shop" && selectedStore && (
            <>
              <div style={sx("height:140px;border-radius:14px;overflow:hidden;background:var(--surface-muted)")}>
                <ImageSlot src={storePhoto(selectedStore)} placeholder={String(selectedStore.name)} decorative />
              </div>
              <div>
                <div style={sx("font-size:11.5px;font-weight:700;color:var(--color-primary)")}>{whereOf(selectedStore, lang)}</div>
                <h4 className="han-display" style={sx("font-size:20px;font-weight:700;color:var(--text-heading);margin:2px 0 4px")}>
                  {String(selectedStore.name)}
                </h4>
                <div style={sx("font-size:14px;font-weight:800;color:var(--color-accent)")}>
                  {priceOf(selectedStore, state.mode).label}
                </div>
              </div>
              <div style={sx("display:grid;gap:8px;margin-top:auto")}>
                <Button size="sm" color="accent" onClick={() => router.push(href.store(String(selectedStore.id)))}>
                  {pk({ tr: "Dükkân Sayfasına Git", en: "Open Real Shop Page" }, lang)}
                </Button>
                <Button size="sm" color="primary" variant="outline" onClick={() => router.push(href.directions(String(selectedStore.id)))}>
                  {pk({ tr: "Han İçi Kapı Rehberi", en: "Indoor Wayfinder" }, lang)}
                </Button>
              </div>
            </>
          )}

          {screen === "work" && (
            <>
              <div style={sx("padding:13px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-muted)")}>
                <div style={sx("font-size:11px;font-weight:800;color:var(--color-primary)")}>SANTRAL HAN CANLI ÖZET</div>
                <div style={sx("display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px")}>
                  <div style={sx("padding:9px;border-radius:10px;background:var(--surface-card)")}>
                    <div style={sx("font-size:11px;color:var(--text-muted)")}>Kayıtlı Kiracı</div>
                    <div style={sx("font-size:18px;font-weight:800;color:var(--color-primary)")}>
                      {santralSummary.recordedCount} / {santralSummary.totalUnits}
                    </div>
                  </div>
                  <div style={sx("padding:9px;border-radius:10px;background:var(--surface-card)")}>
                    <div style={sx("font-size:11px;color:var(--text-muted)")}>Onay Bekleyen</div>
                    <div style={sx("font-size:18px;font-weight:800;color:var(--color-warning)")}>
                      {santralSummary.pendingCount}
                    </div>
                  </div>
                </div>
              </div>
              <Button size="sm" color="primary" onClick={() => router.push("/esnaf/yonet")}>
                {pk({ tr: "Esnaf Panelini Aç (60 sn Vitrin)", en: "Open Merchant Panel" }, lang)}
              </Button>
              <Button size="sm" color="accent" variant="outline" onClick={() => router.push("/han-yonetimi")}>
                {pk({ tr: "Han Yönetimi Portalı", en: "Han Office Portal" }, lang)}
              </Button>
            </>
          )}

          {/* Overlay Sheet inside Emulator (PWA Install / Quick Door QR) */}
          {overlaySheet && (
            <div
              style={sx("position:absolute;inset:0;z-index:20;background:rgba(17,19,21,.48);display:flex;align-items:flex-end")}
            >
              <div style={sx("width:100%;padding:16px;border-radius:20px 20px 0 0;background:var(--surface-card);display:grid;gap:10px")}>
                <div style={sx("display:flex;align-items:center;justify-content:space-between")}>
                  <strong style={sx("font-size:14.5px;color:var(--text-heading)")}>
                    {overlaySheet === "door"
                      ? pk({ tr: "Hızlı Kapı QR Tarama", en: "Quick Door QR" }, lang)
                      : pk({ tr: "Ana Ekrana Ekle (PWA)", en: "Add to Home Screen" }, lang)}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setOverlaySheet(null)}
                    style={sx("border:0;background:var(--surface-muted);width:26px;height:26px;border-radius:8px;cursor:pointer;font-weight:800")}
                  >
                    ×
                  </button>
                </div>
                <p style={sx("font-size:12.5px;color:var(--text-muted);margin:0")}>
                  {overlaySheet === "door"
                    ? pk({ tr: "Santral Han A–F katlarında kapı üzerindeki QR etiketi okutarak anında yön bulun.", en: "Scan any door QR placard in Santral Han." }, lang)
                    : pk({ tr: "iPhone: Paylaş (↑) → Ana Ekrana Ekle. Android: (⋮) → Uygulamayı Yükle.", en: "iPhone: Share -> Add to Home Screen." }, lang)}
                </p>
                <Button size="sm" color="accent" onClick={() => { setOverlaySheet(null); router.push("/yer/santral"); }}>
                  {pk({ tr: "Santral Han Kat Planını Aç", en: "Open Santral Floor Plan" }, lang)}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Frosted 5-Tab Mobile Bottom Dock inside Emulator */}
        <div
          style={sx(
            "flex:none;height:54px;display:grid;grid-template-columns:repeat(5,1fr);background:var(--surface-glass);backdrop-filter:blur(18px);border-top:1px solid var(--border-default)",
          )}
        >
          {(
            [
              ["home", "Keşfet", "compass"],
              ["search", "Ara", "magnifier"],
              ["map", "Harita", "map"],
              ["plan", "Plan", "rocket"],
              ["work", "Esnaf", "shop"],
            ] as const
          ).map(([id, lbl, icon]) => {
            const active = screen === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setScreen(id)}
                style={sx(
                  "position:relative;border:0;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-family:inherit;font-size:10px;font-weight:" +
                    (active ? "800" : "600") +
                    ";color:" +
                    (active ? "var(--color-accent)" : "var(--text-muted)") +
                    ";cursor:pointer",
                )}
              >
                {active && (
                  <span style={sx("position:absolute;top:0;width:24px;height:2.5px;border-radius:0 0 3px 3px;background:var(--color-accent)")} />
                )}
                <Icon name={icon} size={17} />
                <span>{lbl}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
