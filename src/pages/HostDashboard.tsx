import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  Gauge,
  Leaf,
  LogOut,
  MapPin,
  MonitorPlay,
  Recycle,
  Truck,
} from "lucide-react";
import type {
  CollectionRequestItem,
  Language,
  PortalRole,
  SmartBinNode,
  UserAccount,
} from "../types/hayah";
import { getCopy } from "../utils/i18n";

interface HostDashboardProps {
  lang: Language;
  user: UserAccount;
  bins: SmartBinNode[];
  collectionRequests: CollectionRequestItem[];
  onRequestPickup: (bin: SmartBinNode) => void;
  onInspectBin: (bin: SmartBinNode) => void;
  onSwitchDashboardRole: (role: PortalRole) => void;
  onLogout: () => void;
}

export function HostDashboard({
  lang,
  user,
  bins,
  collectionRequests,
  onRequestPickup,
  onInspectBin,
  onSwitchDashboardRole,
  onLogout,
}: HostDashboardProps) {
  const t = getCopy(lang);
  const [esgGenerated, setEsgGenerated] = useState(false);

  const avgFill = Math.round(
    bins.reduce((acc, b) => acc + b.fill_pct, 0) / Math.max(1, bins.length)
  );
  const totalImpactKg = Math.round(bins.reduce((acc, b) => acc + b.est_kg, 0));

  const statusBadgeClass = (status: CollectionRequestItem["status"]) => {
    if (status === "pending") {
      return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800";
    }
    if (status === "accepted" || status === "in_transit") {
      return "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800";
    }
    return "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800";
  };

  return (
    <div className="bg-[#F8FAF9] dark:bg-[#0B110E] min-h-[85vh]">
      {/* Emerald Header */}
      <div className="bg-gradient-to-r from-[#06281E] via-[#072B20] to-[#0A3A2B] text-white border-b border-[#0E4836]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="text-[11px] font-mono tracking-wider text-emerald-300 font-semibold uppercase mb-1">
              {t.dashboards.host.kicker}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.dashboards.host.welcome}, {user.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/75 mt-1">
              {t.dashboards.prototypeNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSwitchDashboardRole("customer")}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-white/25 bg-white/5 hover:bg-white/15 text-white whitespace-nowrap cursor-pointer"
            >
              {t.dashboards.switchToCustomer}
            </button>
            <button
              type="button"
              onClick={() => onSwitchDashboardRole("collector")}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-white/25 bg-white/5 hover:bg-white/15 text-white whitespace-nowrap cursor-pointer"
            >
              {t.dashboards.switchToCollector}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-white text-[#072B20] hover:bg-emerald-50 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.nav.logout}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* 4 Top KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Gauge className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.host.smartBinsCount}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {bins.length}
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Recycle className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.host.avgFill}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {avgFill}%
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.host.locationsCount}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {bins.length}
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.host.envImpact}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {totalImpactKg} kg
            </div>
            <div className="text-[11px] text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.host.thisWeek}
            </div>
          </div>
        </div>

        {/* Smart Bins Grid */}
        <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
          <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
            {t.dashboards.host.binsGridTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bins.map((bin) => {
              const hasActiveReq = collectionRequests.some(
                (r) => r.binId === bin.id && r.status !== "collected"
              );
              return (
                <div
                  key={bin.id}
                  className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0D1310] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {bin.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        bin.status === "almost_full"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : bin.status === "maintenance"
                          ? "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      }`}
                    >
                      {t.dashboards.statuses[bin.status]}
                    </span>
                  </div>

                  <div className="text-xs text-[#3F4E46] dark:text-[#A9BCB2] flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span>{lang === "ar" ? bin.name_ar : bin.name_en}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#5B6D63] dark:text-[#8BA095]">
                        {t.dashboards.host.fillLevel}
                      </span>
                      <span className="font-mono font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                        {bin.fill_pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#DCE3DF] dark:bg-[#1E2B24] overflow-hidden">
                      <div
                        className={`h-full ${
                          bin.fill_pct >= 80 ? "bg-amber-500" : "bg-[#059669]"
                        }`}
                        style={{ width: `${bin.fill_pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-[#5B6D63] dark:text-[#8BA095]">
                    {t.dashboards.host.lastCollection}:{" "}
                    {lang === "ar" ? bin.last_collected_ar : bin.last_collected_en}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onInspectBin(bin)}
                      className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE] hover:border-[#059669] cursor-pointer"
                    >
                      {t.dashboards.viewDetails}
                    </button>
                    {!hasActiveReq && (
                      <button
                        type="button"
                        onClick={() => onRequestPickup(bin)}
                        className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>{t.dashboards.host.requestPickup}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collection Status Tracker */}
        <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
          <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
            {t.dashboards.host.collectionStatusTitle}
          </h2>
          <div className="space-y-2.5">
            {collectionRequests.map((req) => (
              <div
                key={req.id}
                data-testid={`host-req-${req.id}`}
                className="px-4 py-3 rounded-xl border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0D1310] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
              >
                <div className="font-mono font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {req.binId} · {req.id}
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#5B6D63] dark:text-[#8BA095]">
                    <Clock className="w-3.5 h-3.5" />
                    {req.requestedAt}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-md border text-xs font-semibold ${statusBadgeClass(
                      req.status
                    )}`}
                  >
                    {t.dashboards.statuses[req.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ESG Report & Interactive Display Ad Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              <FileCheck2 className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
              <span>{t.dashboards.host.esgTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setEsgGenerated(true)}
              className="px-4 py-2.5 rounded-lg text-xs font-bold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] cursor-pointer"
            >
              {t.dashboards.host.esgBtn}
            </button>
            {esgGenerated && (
              <div className="p-3.5 rounded-lg border border-[#059669] bg-emerald-50/60 dark:bg-emerald-950/30 text-xs text-[#047857] dark:text-[#34D399] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {lang === "ar"
                    ? `تم توثيق تقرير الاستدامة لـ ${user.organization}: معدل تحويل 81% وصافي كربون مُوفر ${(totalImpactKg * 0.92).toFixed(1)} كجم.`
                    : `Verified ESG Snapshot for ${user.organization}: 81% circular diversion rate · ${(totalImpactKg * 0.92).toFixed(1)} kg CO₂ avoided.`}
                </span>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              <MonitorPlay className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
              <span>{t.dashboards.host.adTitle}</span>
            </div>
            <p className="text-xs text-[#5B6D63] dark:text-[#8BA095] leading-relaxed">
              {t.dashboards.host.adDesc}
            </p>
            <div className="p-3 rounded-lg bg-[#072B20] text-emerald-100 text-xs font-medium flex items-center justify-between">
              <span>HAYAH SMART DISPLAY · SLOT #1</span>
              <span className="font-mono text-emerald-300">ACTIVE B2B SPONSOR</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
