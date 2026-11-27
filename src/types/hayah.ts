export type Language = "ar" | "en";
export type ThemeMode = "light" | "dark";
export type PortalRole = "customer" | "host" | "collector";

export type PageId =
  | "home"
  | "journey"
  | "smart-bin"
  | "expert-system"
  | "impact"
  | "about"
  | "contact"
  | "auth"
  | "dashboard";

export type WasteMaterial =
  | "plastic"
  | "paper"
  | "glass"
  | "metal"
  | "biological"
  | "cardboard"
  | "trash"
  | "battery"
  | "shoes"
  | "clothes"
  | "pharma_vial";

export type WasteStream = "recyclable" | "organic" | "general";

export interface WastePreset {
  id: string;
  name_en: string;
  name_ar: string;
  category_en: string;
  category_ar: string;
  material: WasteMaterial;
  contamination_pct: number;
  moisture_pct: number;
  weight_grams: number;
  has_liquid_residue: boolean;
  battery_detected: boolean;
  pharma_mode?: boolean;
  imageUrl?: string;
  code: string;
}

export interface RuleTraceItem {
  rule_id: string;
  salience: number;
  domain: string;
  title_en: string;
  title_ar: string;
  matched: boolean;
  condition_summary_en: string;
  condition_summary_ar: string;
  action_taken_en: string;
  action_taken_ar: string;
}

export interface WasteExpertResult {
  engine: string;
  fired_rule_id: string;
  facts: Record<string, unknown>;
  decision: {
    stream: WasteStream;
    compartment_actuator: string;
    confidence: number;
    points_awarded: number;
    co2_saved_kg: number;
    economic_value_egp: number;
    pathway_en: string;
    pathway_ar: string;
    recommendation_en: string;
    recommendation_ar: string;
  };
  inference_trace: RuleTraceItem[];
}

export interface FleetExpertResult {
  engine: string;
  fired_rule_id: string;
  decision: {
    urgency_level: "critical" | "high" | "moderate" | "nominal";
    dispatch_window_hours: number;
    action_code: string;
    summary_en: string;
    summary_ar: string;
    maintenance_flags: Array<{
      code: string;
      en: string;
      ar: string;
    }>;
  };
  inference_trace: RuleTraceItem[];
}

export interface KnowledgeCatalogRule {
  rule_id: string;
  salience: number;
  domain: string;
  title_en: string;
  title_ar: string;
  condition_en: string;
  condition_ar: string;
  action_en: string;
  action_ar: string;
}

export interface KnowledgeCatalogResponse {
  python_version: string;
  waste_rules: KnowledgeCatalogRule[];
  fleet_rules: KnowledgeCatalogRule[];
  source_preview: string;
}

export interface SmartBinNode {
  id: string;
  name_en: string;
  name_ar: string;
  host_en: string;
  host_ar: string;
  zone_type: "campus" | "mall" | "hospital" | "residential";
  status: "active" | "almost_full" | "maintenance";
  x: number;
  y: number;
  fill_pct: number;
  recyclable_fill_pct: number;
  organic_fill_pct: number;
  general_fill_pct: number;
  organic_temp_c: number;
  battery_pct: number;
  est_kg: number;
  last_collected_en: string;
  last_collected_ar: string;
}

export interface RouteOptimizationResult {
  engine: string;
  depot: { x: number; y: number };
  threshold_pct: number;
  total_bins: number;
  visited_count: number;
  skipped_count: number;
  ordered_stops: Array<{
    stop_index: number;
    id: string;
    name_en: string;
    name_ar: string;
    x: number;
    y: number;
    fill_pct: number;
    organic_fill_pct: number;
    est_kg: number;
  }>;
  skipped_ids: string[];
  metrics: {
    naive_distance_km: number;
    optimized_distance_km: number;
    distance_saved_km: number;
    distance_saved_pct: number;
    fuel_saved_liters: number;
    co2_saved_kg: number;
    recovered_payload_kg: number;
  };
}

export interface ImpactSimulationResult {
  engine: string;
  inputs: {
    num_bins: number;
    daily_kg_per_bin: number;
    diversion_rate_pct: number;
    horizon_months: number;
  };
  totals: {
    diverted_tons: number;
    co2_avoided_tons: number;
    economic_value_egp: number;
    economic_value_usd: number;
    energy_saved_mwh: number;
    trees_equivalent: number;
    landfill_m3_saved: number;
    compost_yield_tons: number;
  };
  monthly_series: Array<{
    month: number;
    diverted_tons: number;
    co2_tons: number;
    value_egp: number;
    cum_diverted_tons: number;
    cum_co2_tons: number;
  }>;
}

export interface SortingLogEntry {
  id: string;
  timestamp: string;
  itemNameEn: string;
  itemNameAr: string;
  stream: WasteStream;
  binId: string;
  ruleId: string;
  points: number;
  co2Kg: number;
  valueEgp: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface UserAccount {
  id: string;
  memberCode: string;
  role: PortalRole;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  organization: string;
  memberSince: string;
}

export type RewardCategory = "all" | "food" | "beauty" | "shopping" | "sports" | "entertainment";

export interface RewardOffer {
  id: string;
  category: Exclude<RewardCategory, "all">;
  title_en: string;
  title_ar: string;
  offer_en: string;
  offer_ar: string;
  cost: number;
  expires: string;
  iconCode: string;
}

export interface RedemptionHistoryEntry {
  id: string;
  partner_en: string;
  partner_ar: string;
  date: string;
  pointsDelta: number;
}

export type CollectionStatus = "pending" | "accepted" | "in_transit" | "collected";

export interface CollectionRequestItem {
  id: string;
  binId: string;
  location_en: string;
  location_ar: string;
  fillPct: number;
  priority: "high" | "normal";
  requestedAt: string;
  status: CollectionStatus;
}

export interface RecyclingTransaction {
  id: string;
  memberCode: string;
  stream: WasteStream;
  kg: number;
  time: string;
  points: number;
}
