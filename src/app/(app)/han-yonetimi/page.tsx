"use client";

// HAN — Han Yönetimi Portalı (/han-yonetimi): 5-KPI + 5-tab building manager workspace
// synced to RBAC session (ops_sessions via /api/auth) + HanModerationQueue + /panel/iceaktar.

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import * as AD from "@/data/han-admin";
import * as SC from "@/data/han-scale";
import type { Lang } from "@/data/types";
import { Alert, Button, Select } from "@/ds";
import { HanModerationQueue } from "@/components/moderation/HanModerationQueue";
import {
  getActiveCampaigns,
  getHanAnnouncements,
  getHanManagementSummary,
} from "@/lib/ecosystem";
import { loc, num, tx } from "@/lib/i18n";
import { groupRecordsByHan } from "@/lib/moderationGrouping";
import { pagePad } from "@/lib/layout";
import { PARAM, getStr, href } from "@/lib/routes";
import { sx } from "@/lib/sx";
import { useApp } from "@/state/AppState";

const pk = (o: Record<string, string>, lang: Lang) => o[lang] || o.tr;

export type ManagerTab =
  | "envanter"
  | "sahiplenme"
  | "duyurular"
  | "kampanya_etkinlik"
  | "moderasyon";

const MANAGER_TABS: { id: ManagerTab; label: Record<Lang, string> }[] = [
  { id: "envanter", label: { tr: "Kat & Kapı Envanteri", en: "Floor Inventory", ru: "Этажи", ar: "الطوابق" } },
  { id: "sahiplenme", label: { tr: "Sahiplenme Talepleri", en: "Ownership Claims", ru: "Заявки", ar: "طلبات التملك" } },
  { id: "duyurular", label: { tr: "Bina Duyuruları", en: "Building Notices", ru: "Объявления", ar: "إعلانات المبنى" } },
  { id: "kampanya_etkinlik", label: { tr: "Kampanya & Etkinlik", en: "Campaigns & Events", ru: "Акции", ar: "الحملات" } },
  { id: "moderasyon", label: { tr: "Kayıt Moderasyonu", en: "Moderation Queue", ru: "Модерация", ar: "المراجعة" } },
];

export default function HanManagementPage() {
  return (
    <Suspense fallback={null}>
      <HanManagementScreen />
    </Suspense>
  );
}

function HanManagementScreen() {
  const { state, toast } = useApp();
  const router = useRouter();
  const sp = useSearchParams();
  const { lang } = state;

  const initialPlace = getStr(sp, PARAM.place, "santral");
  const [placeId, setPlaceId] = useState(initialPlace);
  const [activeTab, setActiveTab] = useState<ManagerTab>("envanter");
  const [activeFloor, setActiveFloor] = useState<number | "all">("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [hasOfficerSession, setHasOfficerSession] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d?.ok && d.user) {
          setHasOfficerSession(true);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const sortedPlaces = useMemo(
    () => SC.PLACES.slice().sort((a, b) => (a.id === "santral" ? -1 : b.id === "santral" ? 1 : b.units - a.units)),
    [],
  );

  const summary = useMemo(() => getHanManagementSummary(placeId), [placeId]);
  const announcements = useMemo(() => getHanAnnouncements(placeId), [placeId]);
  const campaigns = useMemo(() => getActiveCampaigns().slice(0, 6), []);
  const moderationGroups = useMemo(
    () => groupRecordsByHan(SC.recordsOfPlace(placeId), "pending"),
    [placeId],
  );
  const pendingClaims = useMemo(
    () => Object.values(state.claims || {}).filter((c) => c.place === placeId || placeId === "santral"),
    [state.claims, placeId],
  );
  const maintenanceCount = useMemo(
    () => SC.recordsOfPlace(placeId).filter((r) => r.status === "askida").length,
    [placeId],
  );

  const visibleFloors = useMemo(
    () => (activeFloor === "all" ? summary.floors : summary.floors.filter((f) => f.floor === activeFloor)),
    [summary.floors, activeFloor],
  );

  return (
    <div style={sx("max-width:1480px;margin:0 auto;" + pagePad(state.vw))}>
      {/* Header */}
      <section
        style={sx(
          "border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);padding:22px 24px;display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap",
        )}
      >
        <div style={sx("flex:1;min-width:260px")}>
          <div style={sx("font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--color-primary)")}>
            {pk({ tr: "HAN YÖNETİMİ & BİNA MÜDÜRLÜĞÜ PORTALI", en: "HAN MANAGEMENT & BUILDING OFFICE PORTAL" }, lang)}
          </div>
          <h1 className="han-display" style={sx("font-size:clamp(22px, 2.8vw, 32px);font-weight:700;color:var(--text-heading);margin:6px 0 0")}>
            {summary.place.name} — {pk({ tr: "Kat, Kiracı & Kapı Yönetimi", en: "Floor, Tenant & Door Directory" }, lang)}
          </h1>
          <p style={sx("font-size:13.5px;color:var(--text-muted);margin:6px 0 0;max-width:68ch;line-height:1.5")}>
            {pk({
              tr: "Han yönetiminin onaylı kiracı listesi tek doğrulama kaynağıdır. Kat bazlı doluluk, boş kapılar, duyurular ve moderasyon kuyruğu buradan takip edilir.",
              en: "The han office tenant list is the single source of verification. Track floor occupancy, vacant doors, notices, and moderation queue.",
            }, lang)}
          </p>
        </div>

        <div style={sx("display:flex;flex-direction:column;gap:8px;min-width:250px")}>
          <Select
            label={pk({ tr: "Han / Çarşı Seçin", en: "Select Han / Bazaar" }, lang)}
            value={placeId}
            onChange={(e) => {
              setPlaceId(e.target.value);
              setActiveFloor("all");
            }}
          >
            {sortedPlaces.map((p) => (
              <option key={p.id} value={p.id}>
                {(p.id === "santral" ? "★ " : "") + p.name + ` (${p.units} birim)`}
              </option>
            ))}
          </Select>
          <div style={sx("display:flex;gap:8px;flex-wrap:wrap")}>
            <Button color="primary" size="sm" iconStart="floor-layer" onClick={() => router.push(href.place(summary.place.id))}>
              {pk({ tr: "Kat Planını Aç", en: "Open Floor Plan" }, lang)}
            </Button>
            <Button color="accent" size="sm" onClick={() => router.push("/panel/iceaktar")}>
              {pk({ tr: "Toplu Liste & Davet ↗", en: "Bulk Import & Invites ↗" }, lang)}
            </Button>
          </div>
        </div>
      </section>

      {/* 5-KPI Grid */}
      <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(min(185px,100%),1fr));gap:12px;margin-top:16px")}>
        {[
          { k: pk({ tr: "Doluluk Oranı", en: "Occupancy Rate" }, lang), v: `%${summary.occupancyPct} (${num(summary.recordedCount, lang)}/${num(summary.totalUnits, lang)})`, tone: "primary" },
          { k: pk({ tr: "Boş / Kiralık Kapı", en: "Vacant Doors" }, lang), v: num(summary.vacantTotal, lang), tone: "info" },
          { k: pk({ tr: "Tadilat / Bakım / Askı", en: "Maintenance / Hold" }, lang), v: num(maintenanceCount, lang), tone: "danger" },
          { k: pk({ tr: "Bekleyen Sahiplenme", en: "Pending Claims" }, lang), v: num(summary.pendingCount + pendingClaims.length, lang), tone: "warning" },
          { k: pk({ tr: "Aktif Bina Duyurusu", en: "Building Notices" }, lang), v: num(announcements.length, lang), tone: "success" },
        ].map((kpi) => (
          <div
            key={kpi.k}
            style={sx("padding:16px 18px;border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card)")}
          >
            <div style={sx("font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--text-muted)")}>{kpi.k}</div>
            <div style={sx(`font-size:22px;font-weight:800;margin-top:6px;color:var(--color-${kpi.tone})`)}>{kpi.v}</div>
          </div>
        ))}
      </div>

      {/* RBAC Info Banner */}
      <div style={sx("margin-top:14px")}>
        <Alert
          color={hasOfficerSession ? "success" : "info"}
          variant="light"
          title={
            hasOfficerSession
              ? pk({ tr: "Yetkili Han Yönetimi Oturumu Açık", en: "Authenticated Han Officer Session Active" }, lang)
              : pk({ tr: "Salt-Okunur Önizleme · Yetkili Oturumu Gerekli", en: "Read-Only Preview · Officer Login Required" }, lang)
          }
        >
          {hasOfficerSession
            ? pk({
                tr: "Moderasyon kuyruğundan kayıt onaylayabilir veya Toplu Liste & KVKK Davet konsoluna (/panel/iceaktar) geçebilirsiniz.",
                en: "You can verify pending claims directly or open Bulk CSV & KVKK Invites (/panel/iceaktar).",
              }, lang)
            : pk({
                tr: "Yazma ve onaylama işlemleri yetkili RBAC oturumu (/giris) gerektirir. Şu an tüm han verilerini salt-okunur inceliyorsunuz.",
                en: "Write and approval actions require an authenticated RBAC officer session (/giris).",
              }, lang)}
        </Alert>
      </div>

      {/* 5 Manager Tabs */}
      <div
        role="tablist"
        style={sx("display:flex;gap:6px;flex-wrap:wrap;margin-top:18px;padding:4px;border-radius:14px;background:var(--surface-muted);border:1px solid var(--border-strong)")}
      >
        {MANAGER_TABS.map((t) => {
          const on = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActiveTab(t.id)}
              style={sx(
                "height:36px;padding:0 14px;border-radius:10px;border:0;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer;" +
                  (on
                    ? "background:var(--color-primary);color:#fff"
                    : "background:transparent;color:var(--text-body)"),
              )}
            >
              {t.label[lang] || t.label.tr}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "envanter" && (
        <>
          <div style={sx("display:flex;gap:8px;flex-wrap:wrap;margin-top:16px")}>
            <button
              type="button"
              onClick={() => setActiveFloor("all")}
              style={sx(
                "height:34px;padding:0 13px;border-radius:999px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;border:1px solid " +
                  (activeFloor === "all"
                    ? "var(--color-primary);background:var(--color-primary);color:#fff"
                    : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
              )}
            >
              {pk({ tr: `Tüm Katlar (${summary.floors.length})`, en: `All Floors (${summary.floors.length})` }, lang)}
            </button>
            {summary.floors.map((fl) => {
              const on = activeFloor === fl.floor;
              return (
                <button
                  key={fl.floor}
                  type="button"
                  onClick={() => setActiveFloor(fl.floor)}
                  style={sx(
                    "height:34px;padding:0 13px;border-radius:999px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;border:1px solid " +
                      (on
                        ? "var(--color-primary);background:var(--color-primary);color:#fff"
                        : "var(--border-strong);background:var(--surface-card);color:var(--text-body)"),
                  )}
                >
                  {fl.label} · {fl.occupiedCount}
                </button>
              );
            })}
          </div>

          <div style={sx("display:flex;flex-direction:column;gap:14px;margin-top:16px")}>
            {visibleFloors.map((fl) => (
              <section
                key={fl.floor}
                style={sx("border-radius:var(--radius-card, 18px);border:1px solid var(--border-strong);background:var(--surface-card);box-shadow:var(--shadow-card);padding:18px 20px")}
              >
                <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--border-default)")}>
                  <div>
                    <h2 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:0")}>{fl.label}</h2>
                    <div style={sx("font-size:12.5px;color:var(--text-muted);margin-top:2px")}>
                      {fl.occupiedCount} {pk({ tr: "kayıtlı kapı", en: "recorded doors" }, lang)} · {fl.verifiedCount} {pk({ tr: "onaylı", en: "verified" }, lang)}
                      {fl.vacantDoors.length > 0 ? ` · ${fl.vacantDoors.length} boş/kiralık` : ""}
                    </div>
                  </div>
                  <Button variant="outline" color="primary" size="sm" onClick={() => router.push(href.place(summary.place.id))}>
                    {pk({ tr: "Kat Krokisinde Gör ➔", en: "View on Floor Plan ➔" }, lang)}
                  </Button>
                </div>

                {fl.vacantDoors.length > 0 && (
                  <div style={sx("display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:10px")}>
                    <span style={sx("font-size:12px;font-weight:700;color:var(--color-warning)")}>
                      🚪 {pk({ tr: "Boş / Kiralık Kapılar:", en: "Vacant Doors:" }, lang)}
                    </span>
                    {fl.vacantDoors.map((d) => (
                      <span key={d} style={sx("font-size:11.5px;font-family:var(--font-mono);font-weight:700;padding:2px 8px;border-radius:6px;background:var(--color-warning-soft);color:var(--color-warning-accent)")}>
                        No:{d}
                      </span>
                    ))}
                  </div>
                )}

                <div style={sx("display:grid;grid-template-columns:repeat(auto-fill,minmax(min(220px,100%),1fr));gap:8px;margin-top:12px")}>
                  {fl.records.slice(0, 24).map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => router.push(href.store(rec.curated || rec.id))}
                      style={sx(
                        "display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid var(--border-default);background:var(--surface-muted);font-family:inherit;text-align:start;cursor:pointer",
                      )}
                    >
                      <span style={sx("flex:none;min-width:44px;text-align:center;padding:4px 6px;border-radius:7px;background:var(--color-primary-soft);color:var(--color-primary);font-family:var(--font-mono);font-size:12px;font-weight:800")}>
                        {rec.door}
                      </span>
                      <span style={sx("flex:1;min-width:0")}>
                        <span style={sx("display:block;font-size:13px;font-weight:700;color:var(--text-heading);overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                          {rec.name}
                        </span>
                        <span style={sx("display:block;font-size:11.5px;color:var(--text-muted)")}>
                          {rec.cat} · {rec.status}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      {activeTab === "sahiplenme" && (
        <div style={sx("margin-top:16px;display:grid;gap:12px")}>
          {pendingClaims.length === 0 ? (
            <Alert color="info" variant="light">
              {pk({ tr: "Tarayıcı oturumunda bekleyen yeni esnaf sahiplenme başvurusu yok. Tüm bekleyen kayıtları Kayıt Moderasyonu sekmesinde görebilirsiniz.", en: "No pending session claims. View all pending door claims in the Moderation Queue tab." }, lang)}
            </Alert>
          ) : (
            pendingClaims.map((cl) => (
              <div key={cl.record} style={sx("padding:14px 16px;border-radius:14px;border:1px solid var(--border-strong);background:var(--surface-card);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap")}>
                <div>
                  <div style={sx("font-size:14.5px;font-weight:800;color:var(--text-heading)")}>{cl.name} · Kapı No: {cl.door}</div>
                  <div style={sx("font-size:12.5px;color:var(--text-muted)")}>{cl.owner} · {cl.tel} · Durum: {cl.status}</div>
                </div>
                <Button size="sm" color="primary" onClick={() => router.push("/panel/kayitlar")}>
                  {pk({ tr: "Panelde İncele →", en: "Review in Admin →" }, lang)}
                </Button>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "duyurular" && (
        <div style={sx("margin-top:16px;display:grid;gap:12px")}>
          {announcements.map((ann) => (
            <article key={ann.id} style={sx("padding:16px 18px;border-radius:16px;border:1px solid var(--border-strong);background:var(--surface-card)")}>
              <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px")}>
                <span style={sx("font-size:11.5px;font-weight:800;padding:2px 9px;border-radius:999px;background:var(--color-primary-soft);color:var(--color-primary)")}>
                  {ann.kind.toUpperCase()} · {ann.dateLabel}
                </span>
              </div>
              <h3 className="han-display" style={sx("font-size:18px;font-weight:700;color:var(--text-heading);margin:8px 0 4px")}>
                {ann.title[lang] || ann.title.tr}
              </h3>
              <p style={sx("font-size:13.5px;color:var(--text-body);margin:0;line-height:1.5")}>
                {ann.body[lang] || ann.body.tr}
              </p>
            </article>
          ))}
        </div>
      )}

      {activeTab === "kampanya_etkinlik" && (
        <div style={sx("margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px")}>
          {campaigns.map((c) => (
            <div key={String(c.id)} style={sx("padding:15px;border-radius:16px;border:1px solid var(--border-strong);background:var(--surface-card)")}>
              <div style={sx("font-size:11.5px;font-weight:800;color:var(--color-accent)")}>{loc(c, "tag", lang)}</div>
              <div style={sx("font-size:15px;font-weight:800;color:var(--text-heading);margin-top:4px")}>{tx(c, lang)}</div>
              <div style={sx("font-size:12.5px;color:var(--text-muted);margin-top:4px")}>{loc(c, "sub", lang)}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "moderasyon" && (
        <div style={sx("margin-top:14px")}>
          <HanModerationQueue
            groups={moderationGroups}
            expandedIds={expandedIds}
            readOnly={!hasOfficerSession}
            onToggleGroup={(pid) => setExpandedIds((prev) => ({ ...prev, [pid]: !(prev[pid] ?? true) }))}
            onSelectRecord={(rid) => router.push(href.store(rid))}
            onQuickApprove={(rid) => {
              AD.setReportState(rid, { status: "dogrulandi", note: "Han Yönetimi portalından hızlı onaylandı" });
              toast(pk({ tr: `${rid} onay kuyruğuna işlendi`, en: "Marked verified" }, lang));
            }}
          />
        </div>
      )}
    </div>
  );
}
