"use client";

import { useState } from "react";

import type { Lang } from "@/data/types";
import { Button, Icon, Input } from "@/ds";
import { QUICK_MOBILE_GOALS, type QuickPlanGoal } from "@/lib/ecosystem";
import { tx } from "@/lib/i18n";
import { sx } from "@/lib/sx";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export interface DayBuilderWizardProps {
  variant?: "embedded" | "modal";
  compact?: boolean;
  onCreated?: (tripId: string) => void;
}

const START_POINTS: { id: string; label: Record<Lang, string>; carry: "el" | "araba" | "kargo" }[] = [
  { id: "eminonu", label: { tr: "Eminönü Vapur & T1 Tramvay", en: "Eminönü Pier & Tram", ru: "Эминёню паром/трамвай", ar: "ميناء وترام أمينونو" }, carry: "el" },
  { id: "sirkeci", label: { tr: "Sirkeci Marmaray & Doğubank", en: "Sirkeci Marmaray", ru: "Сиркеджи Мармарай", ar: "سيركجي مرمراي" }, carry: "el" },
  { id: "beyazit", label: { tr: "Beyazıt · Kapalıçarşı Üst Kapı (Yokuş Aşağı)", en: "Beyazıt · Downhill Entry", ru: "Беязыт (спуск вниз)", ar: "بيازيد (نزول)" }, carry: "el" },
  { id: "ispark", label: { tr: "İSPARK Eminönü Otopark (Araçla)", en: "İSPARK Garage (By Car)", ru: "Парковка İSPARK", ar: "موقف سيارات" }, carry: "araba" },
];

export function DayBuilderWizard({ variant = "embedded", compact = false, onCreated }: DayBuilderWizardProps) {
  const { state, save, toast } = useApp();
  const { lang } = state;

  const [step, setStep] = useState<1 | 2>(1);
  const [goal, setGoal] = useState<QuickPlanGoal>(QUICK_MOBILE_GOALS[0]);
  const [customNote, setCustomNote] = useState("");
  const [startPoint, setStartPoint] = useState(START_POINTS[0].id);
  const [startHour, setStartHour] = useState(10);
  const [hours, setHours] = useState(3);

  const launch = () => {
    const sp = START_POINTS.find((x) => x.id === startPoint) || START_POINTS[0];
    const tripId = "wiz_" + Date.now();
    const extraStop = customNote.trim()
      ? [{ id: `${tripId}_custom`, name: customNote.trim(), qty: goal.mode === "toptan" ? "20" : "1", target: "" }]
      : [];
    const items = [
      ...extraStop,
      ...goal.stops.map((s, idx) => ({
        id: `${tripId}_${idx}`,
        name: s.name,
        qty: s.qty,
        target: s.target || "",
      })),
    ];

    const newTrip = {
      id: tripId,
      name: customNote.trim() ? `${customNote.trim()} · ${tx(goal.title, lang)}` : tx(goal.title, lang),
      day: "today",
      start: startHour,
      hours,
      intent: (goal.mode === "toptan" ? "is" : "gez") as "is" | "gez",
      carry: sp.carry,
      items,
      done: [],
      phase: "rota" as const,
    };

    save({
      mode: goal.mode,
      trips: [newTrip, ...(state.trips || []).slice(0, 6)],
      tripId,
      buyList: items,
    });
    toast(pk({ tr: `2 adımlı rota kuruldu (${sp.label.tr})`, en: "2-step bazaar route created" }, lang));
    onCreated?.(tripId);
  };

  return (
    <section
      data-day-builder-wizard={variant}
      style={sx(
        "border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);padding:" +
          (compact ? "14px 15px" : "18px 20px"),
      )}
    >
      <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap")}>
        <div>
          <div style={sx("font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-primary)")}>
            {pk({ tr: `2 ADIMLI GÜN SİHİRBAZI · ADIM ${step}/2`, en: `2-STEP DAY BUILDER · STEP ${step}/2` }, lang)}
          </div>
          <h3 className="han-display" style={sx("font-size:" + (compact ? "17px" : "20px") + ";font-weight:700;color:var(--text-heading);margin:3px 0 0")}>
            {step === 1
              ? pk({ tr: "1. Bugün Çarşıdan Ne Alacaksın?", en: "1. What Are You Shopping For Today?" }, lang)
              : pk({ tr: "2. Nereden Başlıyorsun & Süren?", en: "2. Starting Point & Time Window" }, lang)}
          </h3>
        </div>
        {step === 2 && (
          <Button size="sm" variant="outline" color="secondary" onClick={() => setStep(1)}>
            ← {pk({ tr: "Geri", en: "Back" }, lang)}
          </Button>
        )}
      </div>

      {step === 1 ? (
        <div style={sx("display:grid;gap:10px;margin-top:12px")}>
          <div style={sx("display:grid;grid-template-columns:" + (compact ? "1fr" : "repeat(auto-fit,minmax(min(220px,100%),1fr))") + ";gap:8px")}>
            {QUICK_MOBILE_GOALS.map((g) => {
              const on = goal.id === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setGoal(g);
                    setHours(g.hours);
                  }}
                  style={sx(
                    "display:flex;align-items:flex-start;gap:10px;padding:11px 12px;border-radius:12px;border:1.5px solid " +
                      (on ? "var(--color-primary)" : "var(--border-default)") +
                      ";background:" +
                      (on ? "var(--color-primary-soft)" : "var(--surface-muted)") +
                      ";text-align:start;cursor:pointer;font-family:inherit",
                  )}
                >
                  <span style={sx("flex:none;width:28px;height:28px;border-radius:8px;background:var(--surface-card);color:var(--color-primary);display:inline-flex;align-items:center;justify-content:center")}>
                    <Icon name={g.icon} size={15} />
                  </span>
                  <span style={sx("min-width:0;flex:1")}>
                    <span style={sx("display:block;font-size:13.5px;font-weight:800;color:var(--text-heading)")}>{tx(g.title, lang)}</span>
                    <span style={sx("display:block;font-size:11.5px;color:var(--text-muted);margin-top:2px")}>{tx(g.sub, lang)}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div style={sx("display:flex;gap:8px;flex-wrap:wrap;align-items:center")}>
            <div style={sx("flex:1 1 200px;min-width:0")}>
              <Input
                size="sm"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder={pk({ tr: "İsteğe bağlı ürün ekle (örn: Çelik küpe, kraft kutu)", en: "Optional product (e.g., steel earrings, gift boxes)" }, lang)}
                aria-label={pk({ tr: "Ek ürün", en: "Additional item" }, lang)}
              />
            </div>
            <Button size="md" color="accent" variant="solid" onClick={() => setStep(2)}>
              {pk({ tr: "Devam: Başlangıç Noktası →", en: "Next: Start Point →" }, lang)}
            </Button>
          </div>
        </div>
      ) : (
        <div style={sx("display:grid;gap:12px;margin-top:12px")}>
          <div style={sx("display:grid;grid-template-columns:" + (compact ? "1fr" : "1fr 1fr") + ";gap:8px")}>
            {START_POINTS.map((sp) => {
              const on = startPoint === sp.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setStartPoint(sp.id)}
                  style={sx(
                    "padding:10px 12px;border-radius:11px;border:1.5px solid " +
                      (on ? "var(--color-accent)" : "var(--border-default)") +
                      ";background:" +
                      (on ? "var(--color-accent-soft)" : "var(--surface-muted)") +
                      ";font-family:inherit;font-size:13px;font-weight:700;color:var(--text-heading);text-align:start;cursor:pointer",
                  )}
                >
                  {sp.label[lang] || sp.label.tr}
                </button>
              );
            })}
          </div>

          <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap")}>
            <div style={sx("display:flex;gap:6px;flex-wrap:wrap")}>
              {[9, 10, 11, 13, 14].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setStartHour(h)}
                  style={sx(
                    "height:30px;padding:0 10px;border-radius:8px;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;border:1px solid " +
                      (startHour === h ? "var(--color-primary);background:var(--color-primary);color:#fff" : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
                  )}
                >
                  {String(h).padStart(2, "0")}:00
                </button>
              ))}
            </div>
            <div style={sx("display:flex;gap:6px;flex-wrap:wrap")}>
              {[2, 3, 4, 6].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setHours(d)}
                  style={sx(
                    "height:30px;padding:0 10px;border-radius:8px;font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;border:1px solid " +
                      (hours === d ? "var(--color-accent);background:var(--color-accent);color:#fff" : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
                  )}
                >
                  {d} {pk({ tr: "saat", en: "hrs" }, lang)}
                </button>
              ))}
            </div>
          </div>

          <Button size="lg" color="accent" variant="solid" fullWidth iconStart="rocket" onClick={launch}>
            {pk({ tr: "Rotamı Kur ve Zaman Çizelgesini Aç", en: "Build My Route & Open Timeline" }, lang)}
          </Button>
        </div>
      )}
    </section>
  );
}
