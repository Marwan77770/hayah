import { useEffect, useState } from "react";
import { AlertTriangle, Battery, Cpu, MapPin, Thermometer, Truck, X } from "lucide-react";
import type { FleetExpertResult, Language, SmartBinNode } from "../types/hayah";
import { getCopy } from "../utils/i18n";

interface BinDetailsModalProps {
  lang: Language;
  bin: SmartBinNode | null;
  onClose: () => void;
  onRequestPickup?: (bin: SmartBinNode) => void;
}

export function BinDetailsModal({
  lang,
  bin,
  onClose,
  onRequestPickup,
}: BinDetailsModalProps) {
  const t = getCopy(lang);
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagResult, setDiagResult] = useState<FleetExpertResult | null>(null);
  const [diagError, setDiagError] = useState<string | null>(null);

  useEffect(() => {
    setDiagResult(null);
    setDiagError(null);
  }, [bin?.id]);

  if (!bin) return null;

  async function runDiagnostics() {
    if (!bin) return;
    setDiagLoading(true);
    setDiagError(null);
    try {
      const res = await fetch("/api/python/expert-fleet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recyclable_fill_pct: bin.recyclable_fill_pct,
          organic_fill_pct: bin.organic_fill_pct,
          general_fill_pct: bin.general_fill_pct,
          organic_temp_c: bin.organic_temp_c,
          hours_since_pickup: bin.fill_pct >= 75 ? 26 : 8,
          battery_pct: bin.battery_pct,
          sensor_drift_mm: bin.status === "maintenance" ? 28 : 4,
          zone_type: bin.zone_type,
          solar_charging: bin.battery_pct > 40,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Diagnostics failed");
      setDiagResult(data as FleetExpertResult);
    } catch (err) {
      setDiagError(err instanceof Error ? err.message : "Failed to run Python diagnostics");
    } finally {
      setDiagLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 bg-[#072B20] text-white">
          <div>
            <div className="text-[11px] font-mono text-emerald-300">{bin.id}</div>
            <h3 id="bin-modal-title" className="text-base sm:text-lg font-bold">
              {t.modal.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.dashboards.close}
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="flex items-start gap-2.5 text-sm text-[#3F4E46] dark:text-[#A9BCB2]">
            <MapPin className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-[#0F1A14] dark:text-[#F1F5F3]">
                {lang === "ar" ? bin.name_ar : bin.name_en}
              </div>
              <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                {lang === "ar" ? bin.host_ar : bin.host_en} · {t.dashboards.host.lastCollection}:{" "}
                {lang === "ar" ? bin.last_collected_ar : bin.last_collected_en}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: t.modal.recyclable, pct: bin.recyclable_fill_pct, bar: "bg-sky-600" },
              { label: t.modal.organic, pct: bin.organic_fill_pct, bar: "bg-emerald-600" },
              { label: t.modal.general, pct: bin.general_fill_pct, bar: "bg-slate-600" },
            ].map((comp) => (
              <div
                key={comp.label}
                className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0B110E]"
              >
                <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">{comp.label}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3] mb-1.5">
                  {comp.pct}%
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#DCE3DF] dark:bg-[#1E2B24] overflow-hidden">
                  <div className={`h-full ${comp.bar}`} style={{ width: `${comp.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1E2B24] flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-amber-600 shrink-0" />
              <div>
                <div className="text-[#5B6D63] dark:text-[#8BA095]">{t.modal.temp}</div>
                <div className="font-mono font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {bin.organic_temp_c}°C
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1E2B24] flex items-center gap-2">
              <Battery className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
              <div>
                <div className="text-[#5B6D63] dark:text-[#8BA095]">{t.modal.battery}</div>
                <div className="font-mono font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {bin.battery_pct}%
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1E2B24] flex items-center gap-2">
              <Truck className="w-4 h-4 text-sky-600 shrink-0" />
              <div>
                <div className="text-[#5B6D63] dark:text-[#8BA095]">{t.modal.estWeight}</div>
                <div className="font-mono font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {bin.est_kg} kg
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={runDiagnostics}
              disabled={diagLoading}
              className="flex-1 min-w-[180px] py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#052E1E] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Cpu className="w-4 h-4" />
              <span>{diagLoading ? t.modal.running : t.modal.runPython}</span>
            </button>

            {onRequestPickup && (
              <button
                type="button"
                onClick={() => {
                  onRequestPickup(bin);
                  onClose();
                }}
                className="py-2.5 px-4 rounded-lg text-sm font-semibold border border-[#CBD5CF] dark:border-[#27382F] text-[#0F1A14] dark:text-[#ECF2EE] hover:bg-[#F1F5F3] dark:hover:bg-[#16201B] cursor-pointer"
              >
                {t.modal.requestCollection}
              </button>
            )}
          </div>

          {diagError && (
            <div
              role="alert"
              className="p-3 rounded-lg text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800"
            >
              {diagError}
            </div>
          )}

          {diagResult && (
            <div
              data-testid="modal-python-diagnostics"
              className="p-4 rounded-xl border border-[#059669]/40 bg-emerald-50/50 dark:bg-emerald-950/25 space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-mono font-bold text-[#047857] dark:text-[#34D399]">
                <span>{diagResult.fired_rule_id}</span>
                <span>
                  {t.expert.urgencyLabels[diagResult.decision.urgency_level]} (
                  {diagResult.decision.dispatch_window_hours} {t.expert.hoursUnit})
                </span>
              </div>
              <p className="text-xs text-[#3F4E46] dark:text-[#B4C4BC] leading-relaxed">
                {lang === "ar" ? diagResult.decision.summary_ar : diagResult.decision.summary_en}
              </p>
              {diagResult.decision.maintenance_flags.length > 0 && (
                <div className="pt-2 space-y-1 border-t border-emerald-200/70 dark:border-emerald-900">
                  {diagResult.decision.maintenance_flags.map((f) => (
                    <div key={f.code} className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        <strong>{f.code}:</strong> {lang === "ar" ? f.ar : f.en}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
