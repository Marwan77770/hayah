import type {
  CollectionRequestItem,
  CollectionStatus,
  Language,
  PortalRole,
  RecyclingTransaction,
  RedemptionHistoryEntry,
  RewardCategory,
  RewardOffer,
  SmartBinNode,
  UserAccount,
  WasteMaterial,
  WastePreset,
  WasteStream,
} from "../types/hayah";

export const LOVABLE_SMART_BIN_IMAGE = "/assets/hayah-smart-bin.png";
export const FACILITY_IMAGE = "/src/assets/images/hayah_circular_facility_1795805123186.jpg";
export const SAMPLE_PLASTIC_IMAGE = "/src/assets/images/hayah_sample_plastic_1795805123692.jpg";
export const SAMPLE_ORGANIC_IMAGE = "/src/assets/images/hayah_sample_organic_1795805123204.jpg";

export const WASTE_PRESETS: WastePreset[] = [
  {
    id: "plastic",
    name_en: "Plastic Bottle (PET)",
    name_ar: "بلاستيك (زجاجة مياه)",
    category_en: "Recyclable · Class 1/10",
    category_ar: "إعادة تدوير · فئة 1/10",
    material: "plastic",
    contamination_pct: 5,
    moisture_pct: 4,
    weight_grams: 34,
    has_liquid_residue: false,
    battery_detected: false,
    imageUrl: SAMPLE_PLASTIC_IMAGE,
    code: "PLS",
  },
  {
    id: "biological",
    name_en: "Biological / Food Waste",
    name_ar: "مخلفات طعام بيولوجية",
    category_en: "Food Waste · Class 2/10",
    category_ar: "مخلفات طعام · فئة 2/10",
    material: "biological",
    contamination_pct: 0,
    moisture_pct: 68,
    weight_grams: 210,
    has_liquid_residue: false,
    battery_detected: false,
    imageUrl: SAMPLE_ORGANIC_IMAGE,
    code: "BIO",
  },
  {
    id: "paper",
    name_en: "Campus Lecture Paper",
    name_ar: "ورق ومحاضرات جامعية",
    category_en: "Recyclable · Class 3/10",
    category_ar: "إعادة تدوير · فئة 3/10",
    material: "paper",
    contamination_pct: 4,
    moisture_pct: 6,
    weight_grams: 85,
    has_liquid_residue: false,
    battery_detected: false,
    code: "PAP",
  },
  {
    id: "metal",
    name_en: "Aluminum Beverage Can",
    name_ar: "معدن (عبوة ألومنيوم)",
    category_en: "Recyclable · Class 4/10",
    category_ar: "إعادة تدوير · فئة 4/10",
    material: "metal",
    contamination_pct: 8,
    moisture_pct: 5,
    weight_grams: 18,
    has_liquid_residue: false,
    battery_detected: false,
    code: "MTL",
  },
  {
    id: "glass",
    name_en: "Clear Glass Bottle",
    name_ar: "زجاج شفاف",
    category_en: "Recyclable · Class 5/10",
    category_ar: "إعادة تدوير · فئة 5/10",
    material: "glass",
    contamination_pct: 6,
    moisture_pct: 5,
    weight_grams: 230,
    has_liquid_residue: false,
    battery_detected: false,
    code: "GLS",
  },
  {
    id: "pharma-vial",
    name_en: "Pharma Medicine Vial & Box",
    name_ar: "عبوة دوائية (تكامل الصيدلة)",
    category_en: "Pharma Stream · MUST Merge",
    category_ar: "مسار الصيدلة المتخصص",
    material: "pharma_vial",
    contamination_pct: 5,
    moisture_pct: 2,
    weight_grams: 95,
    has_liquid_residue: false,
    battery_detected: false,
    pharma_mode: true,
    code: "PHM",
  },
  {
    id: "cardboard",
    name_en: "Shipping Cardboard",
    name_ar: "كرتون تغليف",
    category_en: "General · Class 6/10",
    category_ar: "مخلفات عامة · فئة 6/10",
    material: "cardboard",
    contamination_pct: 12,
    moisture_pct: 10,
    weight_grams: 180,
    has_liquid_residue: false,
    battery_detected: false,
    code: "CRD",
  },
  {
    id: "battery",
    name_en: "Used Battery Cell",
    name_ar: "بطارية مستهلكة",
    category_en: "General Safe · Class 7/10",
    category_ar: "عزل عام آمن · فئة 7/10",
    material: "battery",
    contamination_pct: 0,
    moisture_pct: 0,
    weight_grams: 145,
    has_liquid_residue: false,
    battery_detected: true,
    code: "BAT",
  },
  {
    id: "shoes",
    name_en: "Worn Campus Shoes",
    name_ar: "أحذية مستعملة",
    category_en: "General · Class 8/10",
    category_ar: "مخلفات عامة · فئة 8/10",
    material: "shoes",
    contamination_pct: 15,
    moisture_pct: 8,
    weight_grams: 420,
    has_liquid_residue: false,
    battery_detected: false,
    code: "SHO",
  },
  {
    id: "clothes",
    name_en: "Textile / Cotton Shirt",
    name_ar: "ملابس ومنسوجات",
    category_en: "General · Class 9/10",
    category_ar: "مخلفات عامة · فئة 9/10",
    material: "clothes",
    contamination_pct: 10,
    moisture_pct: 6,
    weight_grams: 260,
    has_liquid_residue: false,
    battery_detected: false,
    code: "CLT",
  },
  {
    id: "trash",
    name_en: "Mixed Residual Trash",
    name_ar: "نفايات مختلطة عامة",
    category_en: "General · Class 10/10",
    category_ar: "مخلفات عامة · فئة 10/10",
    material: "trash",
    contamination_pct: 35,
    moisture_pct: 18,
    weight_grams: 65,
    has_liquid_residue: false,
    battery_detected: false,
    code: "TRS",
  },
];

export const INITIAL_FLEET_BINS: SmartBinNode[] = [
  {
    id: "BIN-001",
    name_en: "MUST Campus — Admin & IT Building",
    name_ar: "حرم MUST — مبنى الإدارة وتكنولوجيا المعلومات",
    host_en: "MUST University — IT",
    host_ar: "جامعة MUST — كلية IT",
    zone_type: "campus",
    status: "active",
    x: 24,
    y: 26,
    fill_pct: 68,
    recyclable_fill_pct: 68,
    organic_fill_pct: 42,
    general_fill_pct: 36,
    organic_temp_c: 26,
    battery_pct: 92,
    est_kg: 58,
    last_collected_en: "Today, 10:30 AM",
    last_collected_ar: "اليوم، 10:30 ص",
  },
  {
    id: "BIN-002",
    name_en: "Food Court — Ground Floor",
    name_ar: "ساحة المطاعم المركزية — الدور الأرضي",
    host_en: "MUST Campus Dining",
    host_ar: "مجمع مطاعم الجامعة",
    zone_type: "campus",
    status: "almost_full",
    x: 72,
    y: 28,
    fill_pct: 84,
    recyclable_fill_pct: 62,
    organic_fill_pct: 84,
    general_fill_pct: 55,
    organic_temp_c: 35,
    battery_pct: 81,
    est_kg: 88,
    last_collected_en: "Yesterday, 6:15 PM",
    last_collected_ar: "أمس، 6:15 م",
  },
  {
    id: "BIN-003",
    name_en: "Campus Central Library",
    name_ar: "المكتبة المركزية للجامعة",
    host_en: "MUST University — Library",
    host_ar: "جامعة MUST — المكتبة",
    zone_type: "campus",
    status: "active",
    x: 38,
    y: 52,
    fill_pct: 24,
    recyclable_fill_pct: 24,
    organic_fill_pct: 12,
    general_fill_pct: 18,
    organic_temp_c: 22,
    battery_pct: 97,
    est_kg: 19,
    last_collected_en: "Just now",
    last_collected_ar: "منذ قليل",
  },
  {
    id: "BIN-004",
    name_en: "Pharmacy Labs & Teaching Hospital",
    name_ar: "معامل كلية الصيدلة والمستشفى الجامعي",
    host_en: "MUST Pharmacy & Hospital",
    host_ar: "كلية الصيدلة والمستشفى",
    zone_type: "hospital",
    status: "almost_full",
    x: 82,
    y: 62,
    fill_pct: 81,
    recyclable_fill_pct: 81,
    organic_fill_pct: 46,
    general_fill_pct: 59,
    organic_temp_c: 25,
    battery_pct: 89,
    est_kg: 72,
    last_collected_en: "Yesterday, 4:00 PM",
    last_collected_ar: "أمس، 4:00 م",
  },
  {
    id: "BIN-005",
    name_en: "City Center Mall — Level 2 Atrium",
    name_ar: "سيتي سنتر مول — البهو الرئيسي",
    host_en: "Commercial Partner Mall",
    host_ar: "مول تجاري شريك",
    zone_type: "mall",
    status: "maintenance",
    x: 60,
    y: 74,
    fill_pct: 73,
    recyclable_fill_pct: 73,
    organic_fill_pct: 58,
    general_fill_pct: 41,
    organic_temp_c: 29,
    battery_pct: 22,
    est_kg: 66,
    last_collected_en: "Yesterday, 11:20 AM",
    last_collected_ar: "أمس، 11:20 ص",
  },
  {
    id: "BIN-006",
    name_en: "Student Housing & Smart Compound",
    name_ar: "المدينة الجامعية والكمبوند الذكي",
    host_en: "Residential Partner",
    host_ar: "السكن الطلابي والكمبوند",
    zone_type: "residential",
    status: "active",
    x: 22,
    y: 72,
    fill_pct: 64,
    recyclable_fill_pct: 64,
    organic_fill_pct: 49,
    general_fill_pct: 44,
    organic_temp_c: 24,
    battery_pct: 91,
    est_kg: 52,
    last_collected_en: "Today, 8:00 AM",
    last_collected_ar: "اليوم، 8:00 ص",
  },
];

export const REWARD_OFFERS: RewardOffer[] = [
  {
    id: "rw-food-court",
    category: "food",
    title_en: "Green Food Court",
    title_ar: "جرين فود كورت",
    offer_en: "25% off any healthy campus meal",
    offer_ar: "خصم 25% على أي وجبة صحية داخل الحرم",
    cost: 300,
    expires: "2026-10-31",
    iconCode: "FD",
  },
  {
    id: "rw-beans-leaf",
    category: "food",
    title_en: "Beans & Leaf Café",
    title_ar: "كافيه بينز آند ليف",
    offer_en: "Free specialty coffee with any pastry",
    offer_ar: "قهوة مختصة مجانية مع أي مخبوزات",
    cost: 150,
    expires: "2026-09-30",
    iconCode: "CF",
  },
  {
    id: "rw-aroma",
    category: "beauty",
    title_en: "Aroma Perfumes",
    title_ar: "أروما للعطور",
    offer_en: "20% off natural eco-fragrances",
    offer_ar: "خصم 20% على العطور الطبيعية الصديقة للبيئة",
    cost: 500,
    expires: "2026-11-15",
    iconCode: "BT",
  },
  {
    id: "rw-ecohome",
    category: "shopping",
    title_en: "EcoHome Store",
    title_ar: "متجر إيكو هوم",
    offer_en: "100 EGP voucher on reusable kits",
    offer_ar: "قسيمة 100 ج.م على المنتجات القابلة لإعادة الاستخدام",
    cost: 250,
    expires: "2026-12-01",
    iconCode: "SH",
  },
  {
    id: "rw-profit-gym",
    category: "sports",
    title_en: "ProFit Campus Gym",
    title_ar: "نادي برو فيت الرياضي",
    offer_en: "1-Week Free Fitness & Wellness Pass",
    offer_ar: "اشتراك أسبوع مجاني في الجيم واللياقة",
    cost: 400,
    expires: "2026-10-20",
    iconCode: "SP",
  },
  {
    id: "rw-opera-hub",
    category: "entertainment",
    title_en: "MUST Opera & Cinema Hub",
    title_ar: "مسرح أوبرا MUST والأنشطة",
    offer_en: "2 Free Event / Screening Tickets",
    offer_ar: "تذكرتان مجانيتان لعروض الأوبرا والأنشطة",
    cost: 350,
    expires: "2026-11-30",
    iconCode: "EN",
  },
];

export const INITIAL_REDEMPTION_HISTORY: RedemptionHistoryEntry[] = [
  {
    id: "red-1",
    partner_en: "EcoHome Store",
    partner_ar: "متجر إيكو هوم",
    date: "2026-07-28",
    pointsDelta: -250,
  },
  {
    id: "red-2",
    partner_en: "Beans & Leaf Café",
    partner_ar: "كافيه بينز آند ليف",
    date: "2026-07-14",
    pointsDelta: -220,
  },
];

export const INITIAL_COLLECTION_REQUESTS: CollectionRequestItem[] = [
  {
    id: "REQ-1042",
    binId: "BIN-002",
    location_en: "Food Court — Ground Floor",
    location_ar: "ساحة المطاعم المركزية — الدور الأرضي",
    fillPct: 84,
    priority: "high",
    requestedAt: "09:12",
    status: "pending",
  },
  {
    id: "REQ-1043",
    binId: "BIN-004",
    location_en: "Pharmacy Labs & Teaching Hospital",
    location_ar: "معامل كلية الصيدلة والمستشفى الجامعي",
    fillPct: 81,
    priority: "high",
    requestedAt: "09:40",
    status: "accepted",
  },
  {
    id: "REQ-1044",
    binId: "BIN-006",
    location_en: "Student Housing & Smart Compound",
    location_ar: "المدينة الجامعية والكمبوند الذكي",
    fillPct: 64,
    priority: "normal",
    requestedAt: "10:05",
    status: "in_transit",
  },
  {
    id: "REQ-1039",
    binId: "BIN-003",
    location_en: "Campus Central Library",
    location_ar: "المكتبة المركزية للجامعة",
    fillPct: 24,
    priority: "normal",
    requestedAt: "Yesterday",
    status: "collected",
  },
];

export const INITIAL_RECYCLING_TRANSACTIONS: RecyclingTransaction[] = [
  { id: "TX-1", memberCode: "HYH-482913", stream: "recyclable", kg: 3.4, time: "09:20", points: 34 },
  { id: "TX-2", memberCode: "HYH-119045", stream: "organic", kg: 1.2, time: "10:05", points: 8 },
  { id: "TX-3", memberCode: "HYH-770233", stream: "recyclable", kg: 5.8, time: "11:41", points: 58 },
];

export const COLLECTION_ROUTES = [
  { id: "RT-1", name_en: "MUST Campus Loop", name_ar: "حلقة حرم جامعة MUST", stops: 4, est_en: "45 min", est_ar: "45 دقيقة" },
  { id: "RT-2", name_en: "City Center Run", name_ar: "مسار وسط المدينة ومول 6 أكتوبر", stops: 2, est_en: "30 min", est_ar: "30 دقيقة" },
  { id: "RT-3", name_en: "Business & Hospital District", name_ar: "حي الأعمال والمستشفى الجامعي", stops: 3, est_en: "1 h", est_ar: "ساعة واحدة" },
];

export const CAMPUS_LEADERBOARD = [
  { rank: 1, faculty_en: "Faculty of Information Technology (IT)", faculty_ar: "كلية تكنولوجيا المعلومات (IT)", points: 4820, kg: 312 },
  { rank: 2, faculty_en: "Faculty of Pharmacy", faculty_ar: "كلية الصيدلة", points: 4490, kg: 289 },
  { rank: 3, faculty_en: "Faculty of Engineering", faculty_ar: "كلية الهندسة", points: 3910, kg: 254 },
  { rank: 4, faculty_en: "Faculty of Oral & Dental Surgery", faculty_ar: "كلية طب الفم والأسنان", points: 3240, kg: 210 },
];

export const TEAM_MEMBERS = [
  { name_ar: "مروان أحمد فتحي عبدالفتاح", name_en: "Marawan Ahmed Fathy", role_ar: "قائد الفريق · كلية IT — تخصص AI (الفرقة الرابعة)", role_en: "Team Leader · IT — AI Track (Level 4)" },
  { name_ar: "ميرنان ممدوح عبدالعزيز", name_en: "Mirnan Mamdouh", role_ar: "كلية الصيدلة — الفرقة الخامسة (مسار المخلفات الدوائية)", role_en: "Pharmacy (Level 5) · Pharma Waste Stream" },
  { name_ar: "يوسف محمد عبدالله", name_en: "Youssef Mohamed", role_ar: "كلية تكنولوجيا المعلومات IT (الفرقة الرابعة)", role_en: "Information Technology IT (Level 4)" },
  { name_ar: "أيه فوزي عطية", name_en: "Aya Fawzy", role_ar: "كلية تكنولوجيا المعلومات IT (الفرقة الرابعة)", role_en: "Information Technology IT (Level 4)" },
  { name_ar: "دنيا كرم عبدالكريم", name_en: "Donia Karam", role_ar: "كلية تكنولوجيا المعلومات IT (الفرقة الرابعة)", role_en: "Information Technology IT (Level 4)" },
];

export const DEFAULT_DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: "acc-cust-demo",
    memberCode: "HYH-286447",
    role: "customer",
    fullName: "Marawan Ahmed",
    email: "ahmedmarawan938@gmail.com",
    phone: "01000000000",
    city: "6th of October",
    organization: "MUST University — Faculty of IT",
    memberSince: "2026-11-27",
  },
  {
    id: "acc-host-demo",
    memberCode: "HST-104200",
    role: "host",
    fullName: "MUST Sustainability Office",
    email: "sustainability@must.edu.eg",
    phone: "0238247455",
    city: "6th of October",
    organization: "Misr University for Science & Technology",
    memberSince: "2026-11-27",
  },
  {
    id: "acc-col-demo",
    memberCode: "COL-882100",
    role: "collector",
    fullName: "Nile Circular Logistics",
    email: "fleet@hayah.app",
    phone: "01100000000",
    city: "Giza & 6th of October",
    organization: "Nile Circular Collection Co.",
    memberSince: "2026-11-27",
  },
];

export function generateMemberQrCode(seedText: string, role: PortalRole): string {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 900000;
  }
  const num = 100000 + Math.abs(hash);
  const prefix = role === "customer" ? "HYH" : role === "host" ? "HST" : "COL";
  return `${prefix}-${num}`;
}

export function validateAuthForm(input: {
  mode: "register" | "login";
  fullName: string;
  email: string;
  password: string;
  phone: string;
  city: string;
}): { valid: boolean; errorKey?: "fullName" | "email" | "password" | "phone" | "city" } {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return { valid: false, errorKey: "email" };
  }
  if (input.password.trim().length < 6) {
    return { valid: false, errorKey: "password" };
  }
  if (input.mode === "register") {
    if (input.fullName.trim().length < 2) return { valid: false, errorKey: "fullName" };
    if (input.phone.trim().length < 7) return { valid: false, errorKey: "phone" };
    if (input.city.trim().length < 2) return { valid: false, errorKey: "city" };
  }
  return { valid: true };
}

export function filterRewardsByCategory(
  offers: RewardOffer[],
  category: RewardCategory
): RewardOffer[] {
  if (category === "all") return offers;
  return offers.filter((o) => o.category === category);
}

export function advanceCollectionStatus(current: CollectionStatus): CollectionStatus {
  if (current === "pending") return "accepted";
  if (current === "accepted") return "in_transit";
  return "collected";
}

export function buildTransactionsCsv(rows: RecyclingTransaction[]): string {
  const header = "TransactionID,MemberCode,Stream,WeightKg,Time,Points";
  const lines = rows.map(
    (r) => `${r.id},${r.memberCode},${r.stream},${r.kg},${r.time},${r.points}`
  );
  return [header, ...lines].join("\n");
}

export function inferMaterialFromFilename(filename: string): WasteMaterial {
  const lower = filename.toLowerCase();
  if (lower.includes("pharma") || lower.includes("med") || lower.includes("vial")) return "pharma_vial";
  if (lower.includes("bat") || lower.includes("lithium")) return "battery";
  if (lower.includes("food") || lower.includes("bio") || lower.includes("apple") || lower.includes("organic")) return "biological";
  if (lower.includes("can") || lower.includes("metal") || lower.includes("alum")) return "metal";
  if (lower.includes("glass")) return "glass";
  if (lower.includes("paper") || lower.includes("doc")) return "paper";
  if (lower.includes("card") || lower.includes("box")) return "cardboard";
  if (lower.includes("shoe")) return "shoes";
  if (lower.includes("cloth") || lower.includes("shirt")) return "clothes";
  return "plastic";
}

export function computeUserTier(points: number): {
  level: number;
  title_en: string;
  title_ar: string;
  nextThreshold: number;
  progressPct: number;
} {
  if (points >= 1500) {
    return {
      level: 4,
      title_en: "Circular Ambassador",
      title_ar: "سفير الاقتصاد الدائري",
      nextThreshold: 2500,
      progressPct: Math.min(100, Math.round(((points - 1500) / 1000) * 100)),
    };
  }
  if (points >= 600) {
    return {
      level: 3,
      title_en: "Zero-Waste Pioneer",
      title_ar: "رائد فرز جامعي",
      nextThreshold: 1500,
      progressPct: Math.round(((points - 600) / 900) * 100),
    };
  }
  if (points >= 150) {
    return {
      level: 2,
      title_en: "Active Eco-Sorter",
      title_ar: "فارز بيئي نشط",
      nextThreshold: 600,
      progressPct: Math.round(((points - 150) / 450) * 100),
    };
  }
  return {
    level: 1,
    title_en: "Eco Starter",
    title_ar: "مبادر بيئي",
    nextThreshold: 150,
    progressPct: Math.round((points / 150) * 100),
  };
}

export function getStreamMetadata(stream: WasteStream, lang: Language): {
  label: string;
  badgeClass: string;
  accentBar: string;
} {
  if (stream === "recyclable") {
    return {
      label: lang === "ar" ? "المخلفات القابلة لإعادة التدوير (Recyclable Waste)" : "Recyclable Waste (Paper, Plastic, Glass, Metal)",
      badgeClass:
        "text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800",
      accentBar: "bg-sky-600 dark:bg-sky-400",
    };
  }
  if (stream === "organic") {
    return {
      label: lang === "ar" ? "مخلفات الطعام والبيولوجي (Food Waste)" : "Food Waste (Biological Waste)",
      badgeClass:
        "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800",
      accentBar: "bg-emerald-600 dark:bg-emerald-400",
    };
  }
  return {
    label: lang === "ar" ? "المخلفات العامة (General Waste)" : "General Waste (Cardboard, Trash, Batteries, Shoes, Clothes)",
    badgeClass:
      "text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700",
    accentBar: "bg-slate-600 dark:bg-slate-400",
  };
}

export function applyCapacityBump(
  current: { recyclable: number; organic: number; general: number },
  stream: WasteStream,
  weightGrams: number
): { recyclable: number; organic: number; general: number } {
  const delta = Math.max(2, Math.min(18, Math.round(weightGrams / 30)));
  if (stream === "recyclable") {
    return { ...current, recyclable: Math.min(100, current.recyclable + delta) };
  }
  if (stream === "organic") {
    return { ...current, organic: Math.min(100, current.organic + delta) };
  }
  return { ...current, general: Math.min(100, current.general + delta) };
}

export function validatePartnerForm(input: {
  name: string;
  email: string;
  organization: string;
  message: string;
}): { valid: boolean; errorKey?: "name" | "email" | "organization" | "message" } {
  if (input.name.trim().length < 2) return { valid: false, errorKey: "name" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return { valid: false, errorKey: "email" };
  if (input.organization.trim().length < 2) return { valid: false, errorKey: "organization" };
  if (input.message.trim().length < 8) return { valid: false, errorKey: "message" };
  return { valid: true };
}
