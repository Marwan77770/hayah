import { useEffect, useState } from "react";
import { Flame, Navigation, RotateCcw, Truck } from "lucide-react";
import type {
  ImpactSimulationResult,
  Language,
  RouteOptimizationResult,
  SmartBinNode,
} from "../types/hayah";
import { FACILITY_IMAGE } from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface FleetAndImpactSectionProps {
  lang: Language;
  bins: SmartBinNode[];
  onSimulateSurge: () => void;
  onResetFleet: () => void;
  onCollectBins: (binIds: string[]) => void;
}

export function FleetAndImpactSection({
  lang,
  bins,
  onSimulateSurge,
  onResetFleet,
  onCollectBins,
}: FleetAndImpactSectionProps) {
  const t = getCopy(lang);
  const [thresholdPct, setThresholdPct] = useState(55);
  const [routeResult, setRouteResult] = useState<RouteOptimizationResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);

  const [numBins, setNumBins] = useState(30);
  const [dailyKg, setDailyKg] = useState(65);
  const [diversionRate, setDiversionRate] = useState(78);
  const [horizonMonths, setHorizonMonths] = useState(12);
  const [impactResult, setImpactResult] = useState<ImpactSimulationResult | null>(null);

  async function optimizeRoute(targetBins = bins, targetThreshold = thresholdPct) {
    setRouteLoading(true);
    try {
      const res = await fetch("/api/python/optimize-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bins: targetBins,
          threshold_pct: targetThreshold,
          depot: { x: 12, y: 84 },
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as RouteOptimizationResult;
        setRouteResult(data);
      }
    } finally {
      setRouteLoading(false);
    }
  }

  async function simulateImpact(
    b = numBins,
    kg = dailyKg,
    div = diversionRate,
    months = horizonMonths
  ) {
    const res = await fetch("/api/python/impact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        num_bins: b,
        daily_kg_per_bin: kg,
        diversion_rate_pct: div,
        horizon_months: months,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as ImpactSimulationResult;
      setImpactResult(data);
    }
  }

  useEffect(() => {
    optimizeRoute(bins, thresholdPct);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bins, thresholdPct]);

  useEffect(() => {
    simulateImpact(30, 65, 78, 12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const depot = routeResult?.depot ?? { x: 12, y: 84 };
  const stops = routeResult?.ordered_stops ?? [];
  const optimizedPathPoints = [
    `${depot.x},${depot.y}`,
    ...stops.map((s) => `${s.x},${s.y}`),
    `${depot.x},${depot.y}`,
  ].join(" ");

  const naivePathPoints = [
    `${depot.x},${depot.y}`,
    ...bins.map((b) => `${b.x},${b.y}`),
    `${depot.x},${depot.y}`,
  ].join(" ");

  const maxMonthlyTons = Math.max(
    1,
    ...(impactResult?.monthly_series.map((m) => m.diverted_tons) ?? [1])
  );

  return (
    <section
      id="fleet-impact"
      className="py-16 sm:py-20 border-b border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#0D1310]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-16">
        {/* Part 1: Python 2-Opt Fleet Route Optimizer */}
        <div>
          <div className="max-w-3xl mb-8">
            <p className="text-xs sm:text-sm font-medium text-[#047857] dark:text-[#34D399] mb-2">
              {t.fleet.kicker}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1A14] dark:text-[#F1F5F3] text-balance mb-3">
              {t.fleet.title}
            </h2>
            <p className="text-sm sm:text-base text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
              {t.fleet.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive District SVG Map */}
            <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 text-xs text-[#3F4E46] dark:text-[#A9BCB2]">
                  <span>
                    {lang === "ar" ? "المسار التقليدي: متقطع" : "Naive Route: Dashed"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#047857] dark:text-[#34D399]">
                    {lang === "ar" ? "مسار Python 2-Opt: متصل" : "Python 2-Opt: Solid"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onSimulateSurge}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5 text-amber-600" />
                    <span>{t.fleet.surgeBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setThresholdPct(55);
                      onResetFleet();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#0B110E] text-[#3F4E46] dark:text-[#A9BCB2] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.fleet.resetFleetBtn}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#090D0B] overflow-hidden">
                <svg
                  viewBox="0 0 100 100"
                  className="w-full h-[320px] sm:h-[370px]"
                  role="img"
                  aria-label="HAYAH Smart Bin Fleet Route Optimization Map"
                >
                  {[20, 40, 60, 80].map((g) => (
                    <g key={g} className="stroke-[#E9EFEC] dark:stroke-[#16201B]" strokeWidth="0.3">
                      <line x1={g} y1={0} x2={g} y2={100} />
                      <line x1={0} y1={g} x2={100} y2={g} />
                    </g>
                  ))}

                  <polyline
                    points={naivePathPoints}
                    fill="none"
                    className="stroke-slate-400/50 dark:stroke-slate-600/50"
                    strokeWidth="0.6"
                    strokeDasharray="1.5 1.5"
                  />

                  {stops.length > 0 && (
                    <polyline
                      points={optimizedPathPoints}
                      fill="none"
                      className="stroke-[#059669] dark:stroke-[#34D399]"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  )}

                  <g transform={`translate(${depot.x}, ${depot.y})`}>
                    <rect
                      x="-3"
                      y="-3"
                      width="6"
                      height="6"
                      rx="1"
                      className="fill-[#0F1A14] dark:fill-[#ECF2EE]"
                    />
                    <text
                      x="0"
                      y="6.8"
                      textAnchor="middle"
                      className="fill-[#0F1A14] dark:fill-[#ECF2EE] text-[2.8px] font-bold"
                    >
                      {lang === "ar" ? "المركز" : "DEPOT"}
                    </text>
                  </g>

                  {bins.map((bin) => {
                    const stop = stops.find((s) => s.id === bin.id);
                    const isCritical =
                      Math.max(bin.fill_pct, bin.organic_fill_pct) >= 85 ||
                      bin.organic_temp_c >= 34;
                    const isSkipped = !stop;
                    return (
                      <g key={bin.id} transform={`translate(${bin.x}, ${bin.y})`}>
                        <circle
                          r={isSkipped ? 2.4 : 3.4}
                          className={
                            isSkipped
                              ? "fill-slate-300 dark:fill-slate-700 stroke-slate-400 dark:stroke-slate-500"
                              : isCritical
                              ? "fill-amber-500 stroke-white dark:stroke-[#090D0B]"
                              : "fill-[#059669] dark:fill-[#10B981] stroke-white dark:stroke-[#090D0B]"
                          }
                          strokeWidth="0.6"
                        />
                        {stop && (
                          <text
                            x="0"
                            y="1.1"
                            textAnchor="middle"
                            className="fill-white dark:fill-[#052E1E] text-[2.7px] font-bold font-mono"
                          >
                            {stop.stop_index}
                          </text>
                        )}
                        <text
                          x="0"
                          y="-4.6"
                          textAnchor="middle"
                          className="fill-[#0F1A14] dark:fill-[#ECF2EE] text-[2.4px] font-medium"
                        >
                          {bin.id} ({Math.max(bin.fill_pct, bin.organic_fill_pct)}%)
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Right Controls & Metrics */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815] space-y-4">
                <div>
                  <label
                    htmlFor="fleet-threshold"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1.5"
                  >
                    <span>{t.fleet.thresholdLabel}</span>
                    <span className="font-mono tabular-nums font-bold">{thresholdPct}%</span>
                  </label>
                  <input
                    id="fleet-threshold"
                    type="range"
                    min={25}
                    max={85}
                    step={5}
                    value={thresholdPct}
                    onChange={(e) => setThresholdPct(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => optimizeRoute(bins, thresholdPct)}
                    disabled={routeLoading}
                    className="py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#052E1E] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{t.fleet.optimizeBtn}</span>
                  </button>

                  <button
                    type="button"
                    disabled={stops.length === 0}
                    onClick={() => onCollectBins(stops.map((s) => s.id))}
                    className="py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold border border-[#059669] dark:border-[#34D399] text-[#047857] dark:text-[#34D399] hover:bg-[#059669] hover:text-white dark:hover:bg-[#34D399] dark:hover:text-[#052E1E] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Truck className="w-4 h-4" />
                    <span>{lang === "ar" ? "تنفيذ السحب الآن" : "Collect Stops Now"}</span>
                  </button>
                </div>
              </div>

              {routeResult && (
                <div
                  data-testid="route-metrics-card"
                  className="grid grid-cols-2 gap-3.5"
                >
                  <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                    <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">
                      {t.fleet.naiveDist}
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#3F4E46] dark:text-[#A9BCB2]">
                      {routeResult.metrics.naive_distance_km} km
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-[#059669]/40 dark:border-[#34D399]/40 bg-emerald-50/50 dark:bg-emerald-950/30">
                    <div className="text-xs text-[#047857] dark:text-[#34D399] mb-1">
                      {t.fleet.optDist}
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#047857] dark:text-[#34D399]">
                      {routeResult.metrics.optimized_distance_km} km
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                    <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">
                      {t.fleet.savedDist}
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
                      {routeResult.metrics.distance_saved_pct}%
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                    <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">
                      {t.fleet.co2SavedRoute}
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
                      {routeResult.metrics.co2_saved_kg} kg
                    </div>
                  </div>
                </div>
              )}

              {routeResult && (
                <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815] text-xs space-y-2">
                  <div className="flex justify-between font-semibold text-[#0F1A14] dark:text-[#ECF2EE]">
                    <span>
                      {t.fleet.stopsVisited}: {routeResult.visited_count}
                    </span>
                    <span className="text-[#5B6D63] dark:text-[#8BA095]">
                      {t.fleet.stopsSkipped}: {routeResult.skipped_count}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-[#3F4E46] dark:text-[#A9BCB2]">
                    {routeResult.ordered_stops.map((stop) => (
                      <span key={stop.id}>
                        #{stop.stop_index} {stop.id} ({lang === "ar" ? stop.name_ar : stop.name_en})
                        {stop.stop_index < routeResult.ordered_stops.length ? " →" : ""}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Part 2: Python Circular Economy & Carbon Impact Simulator */}
        <div className="pt-14 border-t border-[#DCE3DF] dark:border-[#1E2B24]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 space-y-5">
              <h3 className="text-xl sm:text-2xl font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                {t.fleet.impactTitle}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                <div>
                  <label
                    htmlFor="imp-bins"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    <span>{t.fleet.binsCount}</span>
                    <span className="font-mono tabular-nums font-bold">{numBins}</span>
                  </label>
                  <input
                    id="imp-bins"
                    type="range"
                    min={5}
                    max={250}
                    step={5}
                    value={numBins}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setNumBins(val);
                      simulateImpact(val, dailyKg, diversionRate, horizonMonths);
                    }}
                    className="w-full accent-[#059669]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="imp-kg"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    <span>{t.fleet.dailyKg}</span>
                    <span className="font-mono tabular-nums font-bold">{dailyKg}</span>
                  </label>
                  <input
                    id="imp-kg"
                    type="range"
                    min={20}
                    max={180}
                    step={5}
                    value={dailyKg}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDailyKg(val);
                      simulateImpact(numBins, val, diversionRate, horizonMonths);
                    }}
                    className="w-full accent-[#059669]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="imp-div"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    <span>{t.fleet.diversionRate}</span>
                    <span className="font-mono tabular-nums font-bold">{diversionRate}%</span>
                  </label>
                  <input
                    id="imp-div"
                    type="range"
                    min={30}
                    max={95}
                    value={diversionRate}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDiversionRate(val);
                      simulateImpact(numBins, dailyKg, val, horizonMonths);
                    }}
                    className="w-full accent-[#059669]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="imp-months"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    <span>{t.fleet.horizonMonths}</span>
                    <span className="font-mono tabular-nums font-bold">{horizonMonths}</span>
                  </label>
                  <input
                    id="imp-months"
                    type="range"
                    min={6}
                    max={24}
                    step={3}
                    value={horizonMonths}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setHorizonMonths(val);
                      simulateImpact(numBins, dailyKg, diversionRate, val);
                    }}
                    className="w-full accent-[#059669]"
                  />
                </div>
              </div>

              {impactResult && (
                <>
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                      <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">
                        {t.fleet.totalDiverted}
                      </div>
                      <div className="text-xl font-bold font-mono tabular-nums text-[#047857] dark:text-[#34D399]">
                        {impactResult.totals.diverted_tons} {t.fleet.tonsUnit}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                      <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">
                        {t.fleet.totalCo2}
                      </div>
                      <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
                        {impactResult.totals.co2_avoided_tons} {t.fleet.tonsUnit}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                      <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">
                        {t.fleet.totalValue}
                      </div>
                      <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
                        {impactResult.totals.economic_value_egp.toLocaleString()} {t.fleet.egpUnit}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                      <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mb-1">
                        {t.fleet.treesEq}
                      </div>
                      <div className="text-xl font-bold font-mono tabular-nums text-[#047857] dark:text-[#34D399]">
                        {impactResult.totals.trees_equivalent.toLocaleString()} {t.fleet.treeUnit}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]">
                    <div className="text-xs font-medium text-[#5B6D63] dark:text-[#8BA095] mb-3">
                      {lang === "ar"
                        ? "التدفق الشهري للمواد المستردة (طن)"
                        : "Monthly Circular Material Recovery (tons)"}
                    </div>
                    <div className="flex items-end gap-1.5 h-28">
                      {impactResult.monthly_series.map((pt) => {
                        const pct = Math.max(10, Math.round((pt.diverted_tons / maxMonthlyTons) * 100));
                        return (
                          <div
                            key={pt.month}
                            className="flex-1 flex flex-col items-center justify-end h-full gap-1"
                            title={`M${pt.month}: ${pt.diverted_tons}t`}
                          >
                            <div
                              className="w-full rounded-t bg-[#059669] dark:bg-[#34D399] transition-all duration-300"
                              style={{ height: `${pct}%` }}
                            />
                            <span className="text-[10px] font-mono tabular-nums text-[#5B6D63] dark:text-[#8BA095]">
                              {pt.month}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <figure className="relative flex-1 rounded-xl overflow-hidden border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#E8EEEC] dark:bg-[#111815] min-h-[300px]">
                <img
                  src={FACILITY_IMAGE}
                  alt={
                    lang === "ar"
                      ? "منشأة فرز وتدوير مستدامة مرتبطة بصناديق HAYAH"
                      : "HAYAH Circular Economy Sorting & Composting Facility"
                  }
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 text-white">
                  <div className="text-sm font-bold mb-1">
                    {lang === "ar"
                      ? "حلقة الاقتصاد الدائري المكتملة"
                      : "Closed-Loop Circular Recovery Hub"}
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed">
                    {lang === "ar"
                      ? "تُربط بيانات الشاحنات ومخرجات الصناديق الذكية مباشرة بمصانع البلاستيك ومحطات الكمبوست وشركاء الصيدلة."
                      : "IoT-verified bin loads feed directly into optical polymer recovery, urban composting, and specialized pharma recycling."}
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
