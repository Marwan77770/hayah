import { useEffect, useState } from "react";
import { AlertTriangle, Check, Code2, Play, Terminal } from "lucide-react";
import type {
  FleetExpertResult,
  KnowledgeCatalogResponse,
  Language,
  WasteExpertResult,
  WasteMaterial,
} from "../types/hayah";
import { getStreamMetadata } from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface PythonExpertStudioProps {
  lang: Language;
}

export function PythonExpertStudio({ lang }: PythonExpertStudioProps) {
  const t = getCopy(lang);
  const [activeTab, setActiveTab] = useState<"waste" | "fleet">("waste");
  const [showSource, setShowSource] = useState(false);
  const [catalog, setCatalog] = useState<KnowledgeCatalogResponse | null>(null);

  // Waste Expert State (10 Proposal Classes + Pharmacy)
  const [wMaterial, setWMaterial] = useState<WasteMaterial>("pharma_vial");
  const [wContam, setWContam] = useState(8);
  const [wMoisture, setWMoisture] = useState(4);
  const [wWeight, setWWeight] = useState(95);
  const [wLiquid, setWLiquid] = useState(false);
  const [wBattery, setWBattery] = useState(false);
  const [wPharmaMode, setWPharmaMode] = useState(true);
  const [wasteResult, setWasteResult] = useState<WasteExpertResult | null>(null);

  // Fleet Expert State
  const [fRecycleFill, setFRecycleFill] = useState(64);
  const [fOrganicFill, setFOrganicFill] = useState(74);
  const [fGeneralFill, setFGeneralFill] = useState(42);
  const [fOrganicTemp, setFOrganicTemp] = useState(36);
  const [fHours, setFHours] = useState(28);
  const [fBattery, setFBattery] = useState(84);
  const [fDrift, setFDrift] = useState(6);
  const [fZone, setFZone] = useState<"campus" | "mall" | "hospital" | "residential">("campus");
  const [fSolar, setFSolar] = useState(true);
  const [fleetResult, setFleetResult] = useState<FleetExpertResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function runWasteInference() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/python/expert-waste", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material: wMaterial,
          contamination_pct: wContam,
          moisture_pct: wMoisture,
          weight_grams: wWeight,
          has_liquid_residue: wLiquid,
          compost_facility_nearby: true,
          battery_detected: wBattery,
          pharma_mode: wPharmaMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Python inference failed");
      setWasteResult(data as WasteExpertResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error executing Python expert system");
    } finally {
      setLoading(false);
    }
  }

  async function runFleetInference() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/python/expert-fleet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recyclable_fill_pct: fRecycleFill,
          organic_fill_pct: fOrganicFill,
          general_fill_pct: fGeneralFill,
          organic_temp_c: fOrganicTemp,
          hours_since_pickup: fHours,
          battery_pct: fBattery,
          sensor_drift_mm: fDrift,
          zone_type: fZone,
          solar_charging: fSolar,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Fleet inference failed");
      setFleetResult(data as FleetExpertResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error executing Python fleet rules");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runWasteInference();
    runFleetInference();
    fetch("/api/python/rules")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setCatalog(d as KnowledgeCatalogResponse);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentTrace =
    activeTab === "waste"
      ? wasteResult?.inference_trace ?? []
      : fleetResult?.inference_trace ?? [];
  const firedRuleId =
    activeTab === "waste" ? wasteResult?.fired_rule_id : fleetResult?.fired_rule_id;

  return (
    <section
      id="expert-system"
      className="py-16 sm:py-20 border-b border-[#DCE3DF] dark:border-[#1E2B24]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium text-[#047857] dark:text-[#34D399] mb-2">
              {t.expert.kicker}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1A14] dark:text-[#F1F5F3] text-balance mb-3">
              {t.expert.title}
            </h2>
            <p className="text-sm sm:text-base text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
              {t.expert.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              role="tablist"
              aria-label="Expert System Knowledge Bases"
              className="inline-flex p-1 rounded-lg bg-[#E9EFEC] dark:bg-[#141E19] border border-[#DCE3DF] dark:border-[#1E2B24]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "waste"}
                onClick={() => setActiveTab("waste")}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === "waste"
                    ? "bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                    : "text-[#3F4E46] dark:text-[#A9BCB2] hover:text-[#0F1A14] dark:hover:text-white"
                }`}
              >
                {t.expert.tabWaste}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "fleet"}
                onClick={() => setActiveTab("fleet")}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === "fleet"
                    ? "bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                    : "text-[#3F4E46] dark:text-[#A9BCB2] hover:text-[#0F1A14] dark:hover:text-white"
                }`}
              >
                {t.expert.tabFleet}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSource((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE] hover:bg-[#F1F5F3] dark:hover:bg-[#16201B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
              <span>{showSource ? t.expert.hideCodeBtn : t.expert.showCodeBtn}</span>
            </button>
          </div>
        </div>

        {/* Optional Python Source & Knowledge Base Drawer */}
        {showSource && catalog && (
          <div className="mb-8 p-5 rounded-xl border border-[#CBD5CF] dark:border-[#24332B] bg-[#0F1713] text-[#DCE8E1]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-mono text-emerald-400">
              <span className="flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                python_engine/expert_system.py (Python {catalog.python_version})
              </span>
              <span>
                {catalog.waste_rules.length} Waste Rules · {catalog.fleet_rules.length} Fleet Rules
              </span>
            </div>
            <pre className="text-xs font-mono leading-relaxed overflow-x-auto max-h-72 p-3 rounded-lg bg-black/40 border border-white/10">
              {catalog.source_preview}
            </pre>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Facts Input */}
          <div className="lg:col-span-5 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            {activeTab === "waste" ? (
              <>
                <div>
                  <label
                    htmlFor="exp-material"
                    className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1.5"
                  >
                    {t.simulator.materialLabel}
                  </label>
                  <select
                    id="exp-material"
                    value={wMaterial}
                    onChange={(e) => setWMaterial(e.target.value as WasteMaterial)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                  >
                    <option value="pharma_vial">{lang === "ar" ? "عبوة دوائية (مسار الصيدلة)" : "Pharma Vial & Box (MUST Pharmacy)"}</option>
                    <option value="plastic">{lang === "ar" ? "بلاستيك (تدوير)" : "Plastic (Recyclable)"}</option>
                    <option value="paper">{lang === "ar" ? "ورق (تدوير)" : "Paper (Recyclable)"}</option>
                    <option value="glass">{lang === "ar" ? "زجاج (تدوير)" : "Glass (Recyclable)"}</option>
                    <option value="metal">{lang === "ar" ? "معادن (تدوير)" : "Metal (Recyclable)"}</option>
                    <option value="biological">{lang === "ar" ? "مخلفات طعام بيولوجية" : "Biological / Food Waste"}</option>
                    <option value="cardboard">{lang === "ar" ? "كرتون (عام)" : "Cardboard (General)"}</option>
                    <option value="battery">{lang === "ar" ? "بطاريات (عام آمن)" : "Battery Cell (General Safe)"}</option>
                    <option value="shoes">{lang === "ar" ? "أحذية (عام)" : "Shoes (General)"}</option>
                    <option value="clothes">{lang === "ar" ? "ملابس (عام)" : "Clothes (General)"}</option>
                    <option value="trash">{lang === "ar" ? "نفايات مختلطة (عام)" : "Trash (General)"}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="exp-contam"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    <span>{t.simulator.contaminationLabel}</span>
                    <span className="font-mono tabular-nums">{wContam}%</span>
                  </label>
                  <input
                    id="exp-contam"
                    type="range"
                    min={0}
                    max={100}
                    value={wContam}
                    onChange={(e) => setWContam(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="exp-moisture"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    <span>{t.simulator.moistureLabel}</span>
                    <span className="font-mono tabular-nums">{wMoisture}%</span>
                  </label>
                  <input
                    id="exp-moisture"
                    type="range"
                    min={0}
                    max={100}
                    value={wMoisture}
                    onChange={(e) => setWMoisture(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="exp-weight"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    <span>{t.simulator.weightLabel}</span>
                    <span className="font-mono tabular-nums">{wWeight}g</span>
                  </label>
                  <input
                    id="exp-weight"
                    type="range"
                    min={10}
                    max={1000}
                    step={5}
                    value={wWeight}
                    onChange={(e) => setWWeight(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wLiquid}
                      onChange={(e) => setWLiquid(e.target.checked)}
                      className="w-4 h-4 accent-[#059669]"
                    />
                    <span>{t.simulator.liquidLabel}</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wBattery}
                      onChange={(e) => setWBattery(e.target.checked)}
                      className="w-4 h-4 accent-rose-600"
                    />
                    <span>{t.simulator.batteryLabel}</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wPharmaMode}
                      onChange={(e) => setWPharmaMode(e.target.checked)}
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span>{t.simulator.pharmaLabel}</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={runWasteInference}
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-lg text-sm font-semibold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#052E1E] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>{loading ? t.expert.running : t.expert.runInference}</span>
                </button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="fl-rec"
                      className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      <span>{t.expert.fleetControls.recyclableFill}</span>
                      <span className="font-mono tabular-nums">{fRecycleFill}%</span>
                    </label>
                    <input
                      id="fl-rec"
                      type="range"
                      min={0}
                      max={100}
                      value={fRecycleFill}
                      onChange={(e) => setFRecycleFill(Number(e.target.value))}
                      className="w-full accent-[#059669]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fl-org"
                      className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      <span>{t.expert.fleetControls.organicFill}</span>
                      <span className="font-mono tabular-nums">{fOrganicFill}%</span>
                    </label>
                    <input
                      id="fl-org"
                      type="range"
                      min={0}
                      max={100}
                      value={fOrganicFill}
                      onChange={(e) => setFOrganicFill(Number(e.target.value))}
                      className="w-full accent-[#059669]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fl-gen"
                      className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      <span>{t.expert.fleetControls.generalFill}</span>
                      <span className="font-mono tabular-nums">{fGeneralFill}%</span>
                    </label>
                    <input
                      id="fl-gen"
                      type="range"
                      min={0}
                      max={100}
                      value={fGeneralFill}
                      onChange={(e) => setFGeneralFill(Number(e.target.value))}
                      className="w-full accent-[#059669]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fl-temp"
                      className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      <span>{t.expert.fleetControls.organicTemp}</span>
                      <span className="font-mono tabular-nums">{fOrganicTemp}°C</span>
                    </label>
                    <input
                      id="fl-temp"
                      type="range"
                      min={15}
                      max={48}
                      value={fOrganicTemp}
                      onChange={(e) => setFOrganicTemp(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="fl-hrs"
                      className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      <span>{t.expert.fleetControls.hoursSince}</span>
                      <span className="font-mono tabular-nums">{fHours}h</span>
                    </label>
                    <input
                      id="fl-hrs"
                      type="range"
                      min={1}
                      max={96}
                      value={fHours}
                      onChange={(e) => setFHours(Number(e.target.value))}
                      className="w-full accent-[#059669]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fl-bat"
                      className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      <span>{t.expert.fleetControls.batteryPct}</span>
                      <span className="font-mono tabular-nums">{fBattery}%</span>
                    </label>
                    <input
                      id="fl-bat"
                      type="range"
                      min={5}
                      max={100}
                      value={fBattery}
                      onChange={(e) => setFBattery(Number(e.target.value))}
                      className="w-full accent-[#059669]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="fl-drift"
                      className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      <span>{t.expert.fleetControls.sensorDrift}</span>
                      <span className="font-mono tabular-nums">{fDrift}mm</span>
                    </label>
                    <input
                      id="fl-drift"
                      type="range"
                      min={0}
                      max={35}
                      value={fDrift}
                      onChange={(e) => setFDrift(Number(e.target.value))}
                      className="w-full accent-[#059669]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fl-zone"
                      className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      {t.expert.fleetControls.zoneType}
                    </label>
                    <select
                      id="fl-zone"
                      value={fZone}
                      onChange={(e) =>
                        setFZone(e.target.value as "campus" | "mall" | "hospital" | "residential")
                      }
                      className="w-full px-3 py-1.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                    >
                      <option value="campus">{lang === "ar" ? "جامعة MUST / حرم جامعي" : "University Campus"}</option>
                      <option value="mall">{lang === "ar" ? "مركز تجاري" : "Shopping Mall"}</option>
                      <option value="hospital">{lang === "ar" ? "مستشفى جامعي" : "Hospital"}</option>
                      <option value="residential">{lang === "ar" ? "حي سكني" : "Residential"}</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fSolar}
                    onChange={(e) => setFSolar(e.target.checked)}
                    className="w-4 h-4 accent-[#059669]"
                  />
                  <span>{t.expert.fleetControls.solarCharging}</span>
                </label>

                <button
                  type="button"
                  onClick={runFleetInference}
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-lg text-sm font-semibold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#052E1E] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>{loading ? t.expert.running : t.expert.runInference}</span>
                </button>
              </>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-lg text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800"
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Right Panel: Expert Conclusion + Live Rule Trace */}
          <div className="lg:col-span-7 space-y-5">
            {activeTab === "waste" && wasteResult && (
              <div
                data-testid="expert-waste-conclusion"
                className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                    {getStreamMetadata(wasteResult.decision.stream, lang).label}
                  </span>
                  <span className="font-mono text-xs text-[#047857] dark:text-[#34D399] font-semibold">
                    {wasteResult.fired_rule_id} · {wasteResult.decision.compartment_actuator}
                  </span>
                </div>
                <p className="text-sm text-[#3F4E46] dark:text-[#B4C4BC] leading-relaxed mb-3">
                  {lang === "ar"
                    ? wasteResult.decision.recommendation_ar
                    : wasteResult.decision.recommendation_en}
                </p>
                <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] font-mono tabular-nums">
                  {lang === "ar" ? wasteResult.decision.pathway_ar : wasteResult.decision.pathway_en} · +
                  {wasteResult.decision.points_awarded} pts · {wasteResult.decision.economic_value_egp} EGP
                </div>
              </div>
            )}

            {activeTab === "fleet" && fleetResult && (
              <div
                data-testid="expert-fleet-conclusion"
                className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                    {t.expert.urgencyLabels[fleetResult.decision.urgency_level]}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#047857] dark:text-[#34D399] font-semibold">
                    {fleetResult.fired_rule_id} · {t.expert.dispatchWindow}:{" "}
                    {fleetResult.decision.dispatch_window_hours} {t.expert.hoursUnit}
                  </span>
                </div>
                <p className="text-sm text-[#3F4E46] dark:text-[#B4C4BC] leading-relaxed">
                  {lang === "ar"
                    ? fleetResult.decision.summary_ar
                    : fleetResult.decision.summary_en}
                </p>
                {fleetResult.decision.maintenance_flags.length > 0 && (
                  <div className="pt-2 space-y-1.5 border-t border-[#E6ECE9] dark:border-[#1B2720]">
                    {fleetResult.decision.maintenance_flags.map((flag) => (
                      <div
                        key={flag.code}
                        className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300"
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-mono">{flag.code}:</strong>{" "}
                          {lang === "ar" ? flag.ar : flag.en}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Rule-by-Rule Forward Chaining Trace */}
            <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815]">
              <h3 className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-4">
                {t.expert.traceTitle}
              </h3>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pe-1">
                {currentTrace.map((rule) => {
                  const isFired = rule.rule_id === firedRuleId;
                  return (
                    <div
                      key={rule.rule_id}
                      className={`p-3.5 rounded-lg border text-xs transition-colors ${
                        isFired
                          ? "border-[#059669] bg-emerald-50/70 dark:bg-emerald-950/35 dark:border-[#34D399]"
                          : rule.matched
                          ? "border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#15201A]"
                          : "border-[#E6ECE9] dark:border-[#19241E] bg-[#FBFCFB] dark:bg-[#0D1410] opacity-75"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 font-semibold text-[#0F1A14] dark:text-[#ECF2EE]">
                          {isFired && <Check className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />}
                          <span className="font-mono">{rule.rule_id}</span>
                          <span>·</span>
                          <span>{lang === "ar" ? rule.title_ar : rule.title_en}</span>
                        </div>
                        <span className="font-mono tabular-nums text-[11px] text-[#5B6D63] dark:text-[#8BA095]">
                          {t.expert.salience}: {rule.salience} ·{" "}
                          {isFired ? t.expert.matched : t.expert.skipped}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-[#5B6D63] dark:text-[#8BA095] mb-1">
                        IF ({lang === "ar" ? rule.condition_summary_ar : rule.condition_summary_en})
                      </div>
                      <div className="text-[#3F4E46] dark:text-[#B4C4BC]">
                        {lang === "ar" ? rule.action_taken_ar : rule.action_taken_en}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
