import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  LogOut,
  MapPin,
  Navigation,
  QrCode,
  Recycle,
  Scale,
  Truck,
  VideoOff,
} from "lucide-react";
import type {
  CollectionRequestItem,
  Language,
  PortalRole,
  RecyclingTransaction,
  RouteOptimizationResult,
  SmartBinNode,
  UserAccount,
  WasteStream,
} from "../types/hayah";
import {
  buildTransactionsCsv,
  COLLECTION_ROUTES,
  getStreamMetadata,
} from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface CollectorDashboardProps {
  lang: Language;
  user: UserAccount;
  bins: SmartBinNode[];
  collectionRequests: CollectionRequestItem[];
  transactions: RecyclingTransaction[];
  onLogMemberTransaction: (memberCode: string, stream: WasteStream, kg: number) => void;
  onAdvanceRequest: (reqId: string) => void;
  onInspectBin: (bin: SmartBinNode) => void;
  onSwitchDashboardRole: (role: PortalRole) => void;
  onLogout: () => void;
}

export function CollectorDashboard({
  lang,
  user,
  bins,
  collectionRequests,
  transactions,
  onLogMemberTransaction,
  onAdvanceRequest,
  onInspectBin,
  onSwitchDashboardRole,
  onLogout,
}: CollectorDashboardProps) {
  const t = getCopy(lang);
  const [manualMemberId, setManualMemberId] = useState("");
  const [stream, setStream] = useState<WasteStream>("recyclable");
  const [weightKg, setWeightKg] = useState("2.5");
  const [scanSuccess, setScanSuccess] = useState<string | null>(null);

  // Camera QR Scanner state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camActive, setCamActive] = useState(false);
  const [camUnavailable, setCamUnavailable] = useState(false);

  // Python 2-Opt Route Optimizer state
  const [activeRouteName, setActiveRouteName] = useState<string | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeResult, setRouteResult] = useState<RouteOptimizationResult | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const tr of streamRef.current.getTracks()) tr.stop();
      }
    };
  }, []);

  async function startQrCamera() {
    setCamUnavailable(false);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCamUnavailable(true);
      return;
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = media;
      setCamActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = media;
          videoRef.current.play().catch(() => {});
        }
      }, 40);
    } catch {
      setCamUnavailable(true);
      setCamActive(false);
    }
  }

  function stopQrCamera() {
    if (streamRef.current) {
      for (const tr of streamRef.current.getTracks()) tr.stop();
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamActive(false);
  }

  function handleConfirmManual(e: FormEvent) {
    e.preventDefault();
    const cleaned = manualMemberId.trim().toUpperCase();
    const kg = Math.max(0.2, Number(weightKg) || 1);
    if (cleaned.length < 4) return;
    onLogMemberTransaction(cleaned, stream, kg);
    setScanSuccess(cleaned);
    setManualMemberId("");
  }

  function handleExportCsv() {
    const csv = buildTransactionsCsv(transactions);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hayah-recycling-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleStartRoute(routeName: string) {
    setActiveRouteName(routeName);
    setRouteLoading(true);
    try {
      const res = await fetch("/api/python/optimize-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bins,
          threshold_pct: 55,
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

  const activeRequests = collectionRequests.filter((r) => r.status !== "collected");
  const historyRequests = collectionRequests.filter((r) => r.status === "collected");
  const totalCollectedKg = transactions.reduce((acc, r) => acc + r.kg, 0);
  const totalGeneratedPts = transactions.reduce((acc, r) => acc + r.points, 0);

  return (
    <div className="bg-[#F8FAF9] dark:bg-[#0B110E] min-h-[85vh]">
      {/* Emerald Header */}
      <div className="bg-gradient-to-r from-[#06281E] via-[#072B20] to-[#0A3A2B] text-white border-b border-[#0E4836]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="text-[11px] font-mono tracking-wider text-emerald-300 font-semibold uppercase mb-1">
              {t.dashboards.collector.kicker}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.dashboards.collector.welcome}, {user.fullName}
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
              onClick={() => onSwitchDashboardRole("host")}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-white/25 bg-white/5 hover:bg-white/15 text-white whitespace-nowrap cursor-pointer"
            >
              {t.dashboards.switchToHost}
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
        {/* 4 KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.collector.requestsCount}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {activeRequests.length}
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.collector.collectedMat}
            </div>
            <div
              data-testid="collector-total-kg"
              className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]"
            >
              {totalCollectedKg.toFixed(1)} kg
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.collector.pointsGen}
            </div>
            <div
              data-testid="collector-total-pts"
              className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]"
            >
              {totalGeneratedPts.toLocaleString()}
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Recycle className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.collector.historyCount}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {historyRequests.length}
            </div>
          </div>
        </div>

        {/* Scan Member QR + Recycling Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.dashboards.collector.scanMemberTitle}
            </h2>

            <div className="h-44 rounded-xl border border-dashed border-[#CBD5CF] dark:border-[#27382F] bg-[#F1F5F3] dark:bg-[#0B110E] flex flex-col items-center justify-center overflow-hidden p-4 text-center">
              {camActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <div className="space-y-2">
                  <Camera className="w-7 h-7 text-[#5B6D63] dark:text-[#8BA095] mx-auto" />
                  <p className="text-xs text-[#5B6D63] dark:text-[#8BA095] max-w-[240px]">
                    {t.dashboards.collector.scanHint}
                  </p>
                </div>
              )}
            </div>

            {!camActive ? (
              <button
                type="button"
                onClick={startQrCamera}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] text-xs font-bold cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>{t.dashboards.collector.startCamBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopQrCamera}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#CBD5CF] dark:border-[#27382F] text-xs font-bold text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer"
              >
                <VideoOff className="w-4 h-4" />
                <span>{t.dashboards.collector.stopCamBtn}</span>
              </button>
            )}

            {camUnavailable && (
              <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800">
                {t.dashboards.collector.camUnavailableNote}
              </p>
            )}

            <form
              onSubmit={handleConfirmManual}
              className="p-4 rounded-xl border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0D1310] space-y-3"
            >
              <label
                htmlFor="manual-member-id"
                className="block text-xs font-semibold text-[#0F1A14] dark:text-[#F1F5F3]"
              >
                {t.dashboards.collector.manualLabel}
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="manual-stream"
                    className="block text-[11px] text-[#5B6D63] dark:text-[#8BA095] mb-1"
                  >
                    {t.dashboards.collector.streamInputLabel}
                  </label>
                  <select
                    id="manual-stream"
                    value={stream}
                    onChange={(e) => setStream(e.target.value as WasteStream)}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE]"
                  >
                    <option value="recyclable">{t.simulator.chuteA}</option>
                    <option value="organic">{t.simulator.chuteB}</option>
                    <option value="general">{t.simulator.chuteC}</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="manual-kg"
                    className="block text-[11px] text-[#5B6D63] dark:text-[#8BA095] mb-1"
                  >
                    {t.dashboards.collector.weightInputLabel}
                  </label>
                  <input
                    id="manual-kg"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="manual-member-id"
                  type="text"
                  value={manualMemberId}
                  onChange={(e) => setManualMemberId(e.target.value)}
                  placeholder="HYH-482913"
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE]"
                />
                <button
                  type="submit"
                  disabled={manualMemberId.trim().length < 4}
                  data-testid="confirm-qr-btn"
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] disabled:opacity-45 cursor-pointer"
                >
                  {t.dashboards.collector.confirmBtn}
                </button>
              </div>

              {scanSuccess && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#047857] dark:text-[#34D399]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{scanSuccess}</span>
                </div>
              )}
            </form>
          </div>

          {/* Recycling Transactions */}
          <div className="lg:col-span-7 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                {t.dashboards.collector.txTitle}
              </h2>
              <button
                type="button"
                onClick={handleExportCsv}
                data-testid="export-csv-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] text-[#0F1A14] dark:text-[#ECF2EE] hover:border-[#059669] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.dashboards.collector.exportBtn}</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-[340px] overflow-y-auto">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-xl border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0D1310] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <QrCode className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                    <span className="font-mono font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {tx.memberCode}
                    </span>
                  </div>
                  <div className="text-[#5B6D63] dark:text-[#8BA095]">
                    {getStreamMetadata(tx.stream, lang).label.split("(")[0].trim()} · {tx.kg} kg ·{" "}
                    {tx.time}
                  </div>
                  <span className="font-mono font-bold text-[#059669] dark:text-[#34D399]">
                    +{tx.points}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Collection Requests */}
        <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
          <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
            {t.dashboards.collector.requestsTitle}
          </h2>
          <div className="space-y-3">
            {activeRequests.map((req) => {
              const targetBin = bins.find((b) => b.id === req.binId) ?? bins[0];
              const actionLabel =
                req.status === "pending"
                  ? t.dashboards.collector.acceptBtn
                  : req.status === "accepted"
                  ? t.dashboards.collector.dispatchBtn
                  : t.dashboards.collector.completeBtn;
              return (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0D1310] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-sm text-[#0F1A14] dark:text-[#F1F5F3]">
                        {req.binId}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 text-[11px] font-semibold">
                        {t.dashboards.statuses[req.status]}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#E6F4EE] dark:bg-[#112A20] text-[#047857] dark:text-[#34D399] text-[11px] font-semibold">
                        {t.dashboards.priorities[req.priority]}
                      </span>
                    </div>
                    <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                      {lang === "ar" ? req.location_ar : req.location_en}
                    </div>
                    <div className="max-w-xs space-y-1">
                      <div className="flex justify-between text-[11px] text-[#5B6D63] dark:text-[#8BA095]">
                        <span>{t.dashboards.host.fillLevel}</span>
                        <span className="font-mono font-bold">{req.fillPct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#DCE3DF] dark:bg-[#1E2B24] overflow-hidden">
                        <div className="h-full bg-[#059669]" style={{ width: `${req.fillPct}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspectBin(targetBin)}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer"
                    >
                      {t.dashboards.viewDetails}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdvanceRequest(req.id)}
                      data-testid={`advance-req-${req.id}`}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{actionLabel}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collection Routes (Python 2-Opt) & Collection History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.dashboards.collector.routesTitle}
            </h2>
            <div className="space-y-2.5">
              {COLLECTION_ROUTES.map((rt) => (
                <div
                  key={rt.id}
                  className="p-3.5 rounded-xl border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0D1310] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {lang === "ar" ? rt.name_ar : rt.name_en}
                    </div>
                    <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                      {t.dashboards.collector.stopsLabel}: {rt.stops} ·{" "}
                      {t.dashboards.collector.estTimeLabel}:{" "}
                      {lang === "ar" ? rt.est_ar : rt.est_en}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStartRoute(lang === "ar" ? rt.name_ar : rt.name_en)}
                    disabled={routeLoading}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] hover:border-[#059669] text-[#0F1A14] dark:text-[#ECF2EE] whitespace-nowrap cursor-pointer"
                  >
                    {t.dashboards.collector.startRouteBtn}
                  </button>
                </div>
              ))}
            </div>

            {routeResult && (
              <div
                data-testid="collector-route-result"
                className="p-4 rounded-xl border border-[#059669]/40 bg-emerald-50/60 dark:bg-emerald-950/25 text-xs space-y-1.5"
              >
                <div className="flex items-center gap-1.5 font-bold text-[#047857] dark:text-[#34D399]">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{activeRouteName} — Python 2-Opt</span>
                </div>
                <div className="font-mono text-[#0F1A14] dark:text-[#ECF2EE]">
                  {routeResult.metrics.optimized_distance_km} km vs{" "}
                  {routeResult.metrics.naive_distance_km} km ({routeResult.metrics.distance_saved_pct}% saved ·{" "}
                  {routeResult.metrics.co2_saved_kg} kg CO₂)
                </div>
                <div className="text-[#3F4E46] dark:text-[#A9BCB2]">
                  {routeResult.ordered_stops.map((s) => `${s.id}`).join(" → ")}
                </div>
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.dashboards.collector.historyTitle}
            </h2>
            <div className="space-y-2.5">
              {historyRequests.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0D1310] flex items-center justify-between gap-3 text-xs"
                >
                  <span className="font-mono font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                    {item.binId}
                  </span>
                  <span className="text-[#5B6D63] dark:text-[#8BA095]">{item.requestedAt}</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold">
                    {t.dashboards.statuses.collected}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All Network Locations Grid */}
        <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
          <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
            {t.dashboards.collector.locationsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bins.map((bin) => (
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
                    <div className="h-full bg-[#059669]" style={{ width: `${bin.fill_pct}%` }} />
                  </div>
                </div>

                <div className="text-[11px] text-[#5B6D63] dark:text-[#8BA095]">
                  {t.dashboards.host.lastCollection}:{" "}
                  {lang === "ar" ? bin.last_collected_ar : bin.last_collected_en}
                </div>

                <button
                  type="button"
                  onClick={() => onInspectBin(bin)}
                  className="py-1.5 px-3 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE] hover:border-[#059669] cursor-pointer"
                >
                  {t.dashboards.viewDetails}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
