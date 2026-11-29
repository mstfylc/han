// HAN — Bazaar Ecosystem Facade (connects Han Management, Merchants, Campaigns & Bazaar Life).
// Purely derived from live authoritative sources (SC.PLACES, SC.RECORDS, D.CAMPAIGNS, SC.SERVICE_POIS, AD.mergeContent)
// so there is zero duplicated data or split state.

import * as AD from "@/data/han-admin";
import * as D from "@/data/han-data";
import * as SC from "@/data/han-scale";
import type { Lang, Place, ShopRecord } from "@/data/types";

export interface HanFloorSnapshot {
  floor: number;
  label: string;
  occupiedCount: number;
  vacantDoors: string[];
  verifiedCount: number;
  records: ShopRecord[];
}

export interface HanManagementSummary {
  place: Place;
  totalUnits: number;
  recordedCount: number;
  verifiedCount: number;
  pendingCount: number;
  noPhotoCount: number;
  occupancyPct: number;
  vacantTotal: number;
  floors: HanFloorSnapshot[];
}

export function getHanManagementSummary(placeId: string): HanManagementSummary {
  const place = SC.PLACES.find((p) => p.id === placeId) || SC.PLACES[0];
  const all = SC.recordsOfPlace(place.id);
  const verifiedCount = all.filter((r) => r.status === "aktif" || r.status === "onayli").length;
  const pendingCount = all.filter((r) => r.status === "beyan").length;
  const noPhotoCount = all.filter((r) => !r.photos).length;

  const floors: HanFloorSnapshot[] = place.floors.map((fl) => {
    const recs = all
      .filter((r) => r.floor === fl)
      .sort((a, b) => Number(String(a.door).replace(/\D/g, "")) - Number(String(b.door).replace(/\D/g, "")));
    const vacant =
      place.id === "santral"
        ? (SC.SANTRAL_VACANT_DOORS[fl] || []).map(String)
        : [];
    const label =
      place.floorLabels?.[fl] || (fl === 0 ? "Zemin Kat" : fl < 0 ? `Bodrum (${fl})` : `${fl}. Kat`);
    return {
      floor: fl,
      label,
      occupiedCount: recs.length,
      vacantDoors: vacant,
      verifiedCount: recs.filter((r) => r.status === "aktif" || r.status === "onayli").length,
      records: recs,
    };
  });

  const vacantTotal = floors.reduce((sum, f) => sum + f.vacantDoors.length, 0);
  const occupancyPct = place.units > 0 ? Math.min(100, Math.round((all.length / place.units) * 100)) : 0;

  return {
    place,
    totalUnits: place.units,
    recordedCount: all.length,
    verifiedCount,
    pendingCount,
    noPhotoCount,
    occupancyPct,
    vacantTotal,
    floors,
  };
}

// ── 3-Tier Campaigns ──────────────────────────────────────────────────────────
export type CampaignTier = "merchant" | "han" | "venue";

export function classifyCampaignTier(c: Record<string, unknown>): CampaignTier {
  if (c.tier === "merchant" || c.tier === "han" || c.tier === "venue") {
    return c.tier;
  }
  const tag = String(c.tagTr || "").toLowerCase();
  const title = String(c.tr || "").toLowerCase();
  if (title.includes("kargo") || tag.includes("turist") || String(c.area || "").includes("sirkeci")) {
    return "venue";
  }
  if (!c.store || tag.includes("santral han")) return "han";
  return "merchant";
}

export function daysLeftForCampaign(untilLabel: string): number | null {
  const txt = String(untilLabel || "").toLowerCase();
  if (!txt) return null;
  const dayMatch = txt.match(/(\d{1,2})\s*(?:gün|day|days|дн|يوم)/i);
  if (dayMatch) return Math.max(1, Math.min(30, Number(dayMatch[1])));
  if (txt.includes("bugün") || txt.includes("today")) return 1;
  if (txt.includes("hafta") || txt.includes("week")) return 5;
  if (txt.includes("ay") || txt.includes("month")) return 18;
  return 7;
}

export function getActiveCampaigns() {
  return AD.mergeContent(D.CAMPAIGNS || [], "camps");
}

// ── Quick Mobile / Wizard Goals ───────────────────────────────────────────────
export interface QuickPlanGoal {
  id: "toptan-bijuteri" | "ceyiz-dugun" | "elektronik-saat" | "kultur-kahve";
  icon: string;
  hours: number;
  mode: "toptan" | "perakende";
  title: { tr: string; en: string; ru: string; ar: string };
  sub: { tr: string; en: string; ru: string; ar: string };
  stops: { name: string; qty: string; target?: string; hanHint: string }[];
}

export const QUICK_MOBILE_GOALS: QuickPlanGoal[] = [
  {
    id: "toptan-bijuteri",
    icon: "diamond",
    hours: 3,
    mode: "toptan",
    title: { tr: "Toptan Bijuteri & Çelik Takı Turu", en: "Wholesale Jewelry & Steel Tour", ru: "Оптовый тур: бижутерия", ar: "جولة جملة الإكسسوارات" },
    sub: { tr: "Santral Han A–B Kat + Şark Han toptancıları", en: "Santral Han A–B + Şark Han wholesalers", ru: "Сантрал Хан и Шарк Хан", ar: "سانترال خان وشارق خان" },
    stops: [
      { name: "Roza Bijuteri", qty: "24", target: "75", hanHint: "Santral Han · A Kat No:8" },
      { name: "Yılmaz Bijuteri", qty: "36", target: "60", hanHint: "Santral Han · A Kat No:61" },
      { name: "Emre Aksesuar", qty: "48", target: "45", hanHint: "Şark Han · Zemin" },
    ],
  },
  {
    id: "ceyiz-dugun",
    icon: "heart",
    hours: 4,
    mode: "perakende",
    title: { tr: "Düğün, Çeyiz & Kına Hazırlığı", en: "Wedding, Dowry & Henna Prep", ru: "Свадебный и приданый тур", ar: "تجهيزات الزفاف والجهاز" },
    sub: { tr: "Kürkçü Han tekstil + Büyük Yeni Han gümüş + kutu", en: "Kürkçü Han linens + Büyük Yeni Han silver", ru: "Кюркчю Хан и Бююк Ени Хан", ar: "كوركجو خان وبويوك يني خان" },
    stops: [
      { name: "Bursa Havlu Pazarı", qty: "12", target: "140", hanHint: "Kürkçü Han · Zemin Avlu" },
      { name: "Roza Aksesuar", qty: "10", target: "95", hanHint: "Santral Han · A Kat" },
      { name: "Arif Bey Baharat", qty: "2", target: "280", hanHint: "Mısır Çarşısı" },
    ],
  },
  {
    id: "elektronik-saat",
    icon: "smartphone",
    hours: 2,
    mode: "toptan",
    title: { tr: "Telefon Kılıfı, Şarj & Elektronik", en: "Phone Cases, Chargers & Tech", ru: "Чехлы, зарядки и электроника", ar: "أغطية الهواتف والإلكترونيات" },
    sub: { tr: "Santral Han C–D Kat + Doğubank Sirkeci", en: "Santral Han C–D + Doğubank Sirkeci", ru: "Сантрал Хан C–D + Догубанк", ar: "سانترال خان ودوغوبنك" },
    stops: [
      { name: "Zenta Elektronik", qty: "30", target: "85", hanHint: "Santral Han · C Kat No:367" },
      { name: "Pil Dünyası", qty: "20", target: "110", hanHint: "Santral Han · D Kat No:412" },
      { name: "Emre Aksesuar", qty: "50", target: "40", hanHint: "Tahtakale" },
    ],
  },
  {
    id: "kultur-kahve",
    icon: "compass",
    hours: 3,
    mode: "perakende",
    title: { tr: "Tarihi Hanlar, Avlu Kahvesi & Baharat", en: "Historic Hans, Courtyard Coffee & Spice", ru: "Исторические ханы, кофе и специи", ar: "الخانات التاريخية والقهوة والتوابل" },
    sub: { tr: "Büyük Yeni Han 1764 + Zincirli Han + Mısır Çarşısı", en: "Büyük Yeni Han + Zincirli Han + Spice Bazaar", ru: "Бююк Ени Хан + Египетский базар", ar: "بويوك يني خان وسوق التوابل" },
    stops: [
      { name: "Arif Bey Baharat", qty: "1", hanHint: "Mısır Çarşısı · Baharat" },
      { name: "Avlu Gümüş Atölyesi", qty: "1", hanHint: "Büyük Yeni Han · Avlu" },
      { name: "Anadolu Halı", qty: "1", hanHint: "Zincirli Han · Kapalıçarşı" },
    ],
  },
];

// ── Bazaar Life & Field Hospitality (7 Kinds + 5 Amenities) ──────────────────
export type LifeVenueKind = "all" | "hotel" | "cafe" | "diner" | "cargo" | "parking" | "service";
export type LifeAmenity = "koli_emanet" | "wifi_priz" | "hizli_ogle" | "poset_alan" | "han_perk";

export interface BazaarLifeVenue {
  id: string;
  kind: Exclude<LifeVenueKind, "all">;
  name: string;
  area: string;
  walkMinsToSantral: number;
  hours: string;
  cargoCutoff?: string;
  lat: number;
  lng: number;
  tel?: string;
  amenities: LifeAmenity[];
  summary: Record<Lang, string>;
  perk?: Record<Lang, string>;
}

export const LIFE_KIND_TABS: { id: LifeVenueKind; label: Record<Lang, string>; icon: string }[] = [
  { id: "all", label: { tr: "Tümü", en: "All", ru: "Все", ar: "الكل" }, icon: "compass" },
  { id: "hotel", label: { tr: "Otel & Konaklama", en: "Hotels", ru: "Отели", ar: "فنادق" }, icon: "building" },
  { id: "cafe", label: { tr: "Avlu Kahve", en: "Courtyard Cafe", ru: "Кофе во дворе", ar: "مقهى الفناء" }, icon: "heart" },
  { id: "diner", label: { tr: "Esnaf Lokantası", en: "Merchant Diner", ru: "Столовая", ar: "مطعم شعبي" }, icon: "shop" },
  { id: "cargo", label: { tr: "Kargo & Ambar", en: "Cargo & Freight", ru: "Карго", ar: "الشحن" }, icon: "handcart" },
  { id: "parking", label: { tr: "Otopark (İSPARK)", en: "Parking", ru: "Парковка", ar: "موقف" }, icon: "pin" },
  { id: "service", label: { tr: "WC · ATM · Döviz", en: "WC · ATM · FX", ru: "WC · Банкомат", ar: "مرافق وصراف" }, icon: "info" },
];

export const LIFE_AMENITY_FILTERS: { id: LifeAmenity; label: Record<Lang, string> }[] = [
  { id: "koli_emanet", label: { tr: "Koli Emanet", en: "Parcel Hold", ru: "Хранение коробок", ar: "حفظ الطرود" } },
  { id: "wifi_priz", label: { tr: "Wi-Fi & Priz", en: "Wi-Fi & Power", ru: "Wi-Fi и розетка", ar: "واي فاي وكهرباء" } },
  { id: "hizli_ogle", label: { tr: "Hızlı Öğle (15 dk)", en: "Quick Lunch", ru: "Быстрый обед", ar: "غداء سريع" } },
  { id: "poset_alan", label: { tr: "Poşet Dinlenme", en: "Bag Rest Area", ru: "Место для сумок", ar: "استراحة حقائب" } },
  { id: "han_perk", label: { tr: "HAN Esnaf Avantajı", en: "HAN Card Perk", ru: "Бонус HAN", ar: "ميزة خان" } },
];

export const BAZAAR_LIFE_VENUES: BazaarLifeVenue[] = [
  {
    id: "v_buyukyeni_kahve",
    kind: "cafe",
    name: "Büyük Yeni Han Taş Avlu Kahvesi",
    area: "Çakmakçılar · Mahmutpaşa",
    walkMinsToSantral: 4,
    hours: "07:30 – 19:00",
    lat: 41.0132,
    lng: 28.9695,
    tel: "0212 522 17 64",
    amenities: ["poset_alan", "wifi_priz", "han_perk"],
    summary: {
      tr: "1764 yapımı iki avlulu revak altında kumda Türk kahvesi ve sakin sipariş kontrol masaları.",
      en: "Sand-brewed Turkish coffee and calm order-check tables inside the 1764 twin courtyard.",
      ru: "Турецкий кофе на песке в историческом дворе 1764 года.",
      ar: "قهوة تركية على الرمل في فناء تاريخي يعود لعام ١٧٦٤.",
    },
    perk: {
      tr: "HAN rotası gösterene %10 çay/kahve ikramı",
      en: "10% off tea/coffee with active HAN route",
      ru: "Скидка 10% по маршруту HAN",
      ar: "خصم ١٠٪ عند عرض مسار HAN",
    },
  },
  {
    id: "v_tahtakale_lokanta",
    kind: "diner",
    name: "Hasırcılar Tarihi Esnaf Lokantası",
    area: "Tahtakale · Santral Yanı",
    walkMinsToSantral: 2,
    hours: "11:00 – 16:30",
    lat: 41.0155,
    lng: 28.9688,
    tel: "0212 511 40 28",
    amenities: ["hizli_ogle", "poset_alan"],
    summary: {
      tr: "Sulu ev yemekleri, kuru fasulye ve 15 dakikada hızlı esnaf servisi; alt katta poşet/el arabası alanı.",
      en: "Daily home-cooked stews with 15-minute merchant turnaround and ground-floor bag storage.",
      ru: "Домашние обеды за 15 минут рядом с Сантрал Хан.",
      ar: "وجبات يومية سريعة خلال ١٥ دقيقة مع مكان لحفظ الحقائب.",
    },
  },
  {
    id: "v_santral_kargo",
    kind: "cargo",
    name: "Tahtakale Çarşı Kargo & Şehirlerarası Ambar",
    area: "Tahtakale · Sabuncu Han Sk.",
    walkMinsToSantral: 1,
    hours: "09:00 – 18:15",
    cargoCutoff: "17:45",
    lat: 41.0153,
    lng: 28.9681,
    tel: "0552 744 79 38",
    amenities: ["koli_emanet", "han_perk"],
    summary: {
      tr: "Santral Han çıkışında aynı gün koli toplama, bantlama, ambar teslim ve gün boyu koli emaneti.",
      en: "Same-day parcel consolidation, carton taping, interstate freight dispatch & all-day hold.",
      ru: "Сбор и отправка коробок прямо у выхода из Сантрал Хан.",
      ar: "تجميع وشحن الطرود وحفظها طوال اليوم عند مخرج سنترال خان.",
    },
    perk: {
      tr: "17:45 son kabul · HAN kullanıcılarına ücretsiz koli bantlama",
      en: "17:45 cutoff · Free carton taping for HAN visitors",
      ru: "Приём до 17:45 · Бесплатная упаковка",
      ar: "آخر موعد ١٧:٤٥ · تغليف مجاني لرواد HAN",
    },
  },
  {
    id: "v_sirkeci_otel",
    kind: "hotel",
    name: "Sirkeci Konak & Toptancı Butik Oteli",
    area: "Sirkeci · Eminönü İskelesi",
    walkMinsToSantral: 6,
    hours: "7/24 Resepsiyon",
    lat: 41.0144,
    lng: 28.9762,
    tel: "0212 527 88 10",
    amenities: ["koli_emanet", "wifi_priz", "han_perk"],
    summary: {
      tr: "Anadolu'dan gelen toptan alıcılar için erken kahvaltı, koli muhafaza odası ve faks/yazıcı desteği.",
      en: "Early breakfast, secure parcel storage room, and invoice printing for out-of-town buyers.",
      ru: "Ранний завтрак и камера хранения коробок для оптовых гостей.",
      ar: "إفطار مبكر وغرفة لحفظ طرود التجار القادمين من خارج المدينة.",
    },
  },
  {
    id: "v_suleymaniye_otopark",
    kind: "parking",
    name: "İSPARK Eminönü & Küçükpazar Katlı Otopark",
    area: "Küçükpazar · Haliç Kenarı",
    walkMinsToSantral: 5,
    hours: "06:30 – 23:00",
    lat: 41.0172,
    lng: 28.9669,
    amenities: ["poset_alan"],
    summary: {
      tr: "Araçla gelen toptancılar için yokuşsuz giriş; hamal/el arabası ile Santral Han'a 5 dk düz yürüyüş.",
      en: "Flat-grade multi-story garage 5 min handcart distance to Santral Han.",
      ru: "Многоэтажная парковка в 5 минутах пешком без подъёмов.",
      ar: "مرآب طابقي مسطح على بُعد ٥ دقائق سيرًا بدون صعود.",
    },
  },
  {
    id: "v_misir_wc_atm",
    kind: "service",
    name: "Yeni Camii Avlusu ATM, Döviz & WC Noktası",
    area: "Eminönü Meydan · Mısır Çarşısı Yanı",
    walkMinsToSantral: 3,
    hours: "07:00 – 22:00",
    lat: 41.0168,
    lng: 28.9711,
    amenities: ["wifi_priz"],
    summary: {
      tr: "Tüm banka ATM'leri, lisanslı döviz büroları, temiz umumi WC ve tramvay durağı tek noktada.",
      en: "Cluster of major bank ATMs, licensed FX offices, clean WC, and T1 tram stop.",
      ru: "Банкоматы, обмен валюты, туалет и трамвай T1.",
      ar: "صرافات آلية ومكاتب صرافة مرخصة ومرافق نظيفة وترام T1.",
    },
  },
];

export function isNearCargoCutoff(now = new Date(), cutoff = "17:45"): boolean {
  const [ch, cm] = cutoff.split(":").map(Number);
  if (!Number.isFinite(ch) || !Number.isFinite(cm)) return false;
  const minsNow = now.getHours() * 60 + now.getMinutes();
  const minsCut = ch * 60 + cm;
  return minsNow >= minsCut - 90 && minsNow <= minsCut + 30;
}

export interface HanAnnouncement {
  id: string;
  placeId: string;
  kind: "saat" | "kargo" | "bakim" | "duyuru";
  title: Record<Lang, string>;
  body: Record<Lang, string>;
  dateLabel: string;
}

export function getHanAnnouncements(placeId: string): HanAnnouncement[] {
  const name = SC.PLACES.find((p) => p.id === placeId)?.name || "Han";
  return [
    {
      id: `${placeId}_ann_1`,
      placeId,
      kind: "kargo",
      title: {
        tr: `${name} — Yük Asansörü ve Koli Kabul Saatleri`,
        en: `${name} — Freight Lift & Parcel Hours`,
        ru: `${name} — Грузовой лифт и карго`,
        ar: `${name} — مصعد البضائع واستلام الطرود`,
      },
      body: {
        tr: "Hafta içi 08:30–18:30 arası yük asansörü aktiftir. Şehirlerarası kargo son çıkışı 17:45'tir.",
        en: "Freight lift operates Mon–Sat 08:30–18:30; interstate cargo cutoff is 17:45.",
        ru: "Грузовой лифт работает 08:30–18:30; карго до 17:45.",
        ar: "يعمل مصعد البضائع ٠٨:٣٠–١٨:٣٠ وآخر شحن ١٧:٤٥.",
      },
      dateLabel: "Aktif",
    },
    {
      id: `${placeId}_ann_2`,
      placeId,
      kind: "saat",
      title: {
        tr: "Cuma Öğle Namazı Kepenk Arası Hatırlatması",
        en: "Friday Prayer Break Notice",
        ru: "Пятничный перерыв",
        ar: "تذكير استراحة صلاة الجمعة",
      },
      body: {
        tr: "Cuma günleri han içi kapılar 12:45–13:35 arasında kısa mola verir; rota planlayıcı varışları otomatik kaydırır.",
        en: "Doors pause briefly on Fridays around 12:45–13:35; the day planner shifts arrival times automatically.",
        ru: "По пятницам небольшой перерыв 12:45–13:35.",
        ar: "تستريح المتاجر يوم الجمعة ١٢:٤٥–١٣:٣٥ ويُعدل المخطط المواعيد تلقائيًا.",
      },
      dateLabel: "Her Cuma",
    },
  ];
}
