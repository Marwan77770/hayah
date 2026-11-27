import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  QrCode,
  RotateCcw,
  ScanLine,
  Upload,
  VideoOff,
} from "lucide-react";
import type {
  Language,
  PageId,
  SmartBinNode,
  SortingLogEntry,
  WasteExpertResult,
  WasteMaterial,
  WastePreset,
} from "../types/hayah";
import {
  computeUserTier,
  getStreamMetadata,
  inferMaterialFromFilename,
  WASTE_PRESETS,
} from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface SmartBinPageProps {
  lang: Language;
  bins: SmartBinNode[];
  selectedBinId: string;
  onSelectBinId: (id: string) => void;
  ecoPoints: number;
  sortingLog: SortingLogEntry[];
  onSortCompleted: (entry: {
    binId: string;
    itemNameEn: string;
    itemNameAr: string;
    result: WasteExpertResult;
    weightGrams: number;
  }) => void;
  onResetBinCapacity: (binId: string) => void;
  onNavigate: (page: PageId) => void;
}

export function SmartBinPage({
  lang,
  bins,
  selectedBinId,
  onSelectBinId,
  ecoPoints,
  sortingLog,
  onSortCompleted,
  onResetBinCapacity,
  onNavigate,
}: SmartBinPageProps) {
  const t = getCopy(lang);
  const selectedBin = bins.find((b) => b.id === selectedBinId) ?? bins[0];
  const tier = computeUserTier(ecoPoints);

  const [material, setMaterial] = useState<WasteMaterial>("plastic");
  const [itemNameEn, setItemNameEn] = useState("Plastic Bottle (PET)");
  const [itemNameAr, setItemNameAr] = useState("بلاستيك (زجاجة مياه)");
  const [contamination, setContamination] = useState(5);
  const [moisture, setMoisture] = useState(4);
  const [weightGrams, setWeightGrams] = useState(34);
  const [hasLiquid, setHasLiquid] = useState(false);
  const [batteryDetected, setBatteryDetected] = useState(false);
  const [pharmaMode, setPharmaMode] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState<WasteExpertResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live Camera + Photo Upload state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);

  function stopCamera() {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
    };
  }, []);

  async function startCamera() {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(t.simulator.cameraFallback);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 40);
    } catch {
      setCameraError(t.simulator.cameraFallback);
      setCameraActive(false);
    }
  }

  function applyPreset(preset: WastePreset) {
    setMaterial(preset.material);
    setItemNameEn(preset.name_en);
    setItemNameAr(preset.name_ar);
    setContamination(preset.contamination_pct);
    setMoisture(preset.moisture_pct);
    setWeightGrams(preset.weight_grams);
    setHasLiquid(preset.has_liquid_residue);
    setBatteryDetected(preset.battery_detected);
    setPharmaMode(Boolean(preset.pharma_mode));
  }

  async function executeScan(overrides?: {
    mat?: WasteMaterial;
    en?: string;
    ar?: string;
    bat?: boolean;
    pharma?: boolean;
  }) {
    setScanning(true);
    setErrorMsg(null);
    const activeMat = overrides?.mat ?? material;
    const activeEn = overrides?.en ?? itemNameEn;
    const activeAr = overrides?.ar ?? itemNameAr;
    const activeBat = overrides?.bat ?? batteryDetected;
    const activePharma = overrides?.pharma ?? pharmaMode;

    try {
      const res = await fetch("/api/python/expert-waste", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material: activeMat,
          contamination_pct: contamination,
          moisture_pct: moisture,
          weight_grams: weightGrams,
          has_liquid_residue: hasLiquid,
          compost_facility_nearby: true,
          battery_detected: activeBat,
          pharma_mode: activePharma,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Python sort engine failed");

      const typed = data as WasteExpertResult;
      setLastResult(typed);
      onSortCompleted({
        binId: selectedBin.id,
        itemNameEn: activeEn,
        itemNameAr: activeAr,
        result: typed,
        weightGrams,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to execute scan");
    } finally {
      setScanning(false);
    }
  }

  async function captureCameraFrame() {
    if (videoRef.current && canvasRef.current) {
      const vid = videoRef.current;
      const cvs = canvasRef.current;
      cvs.width = vid.videoWidth || 640;
      cvs.height = vid.videoHeight || 420;
      const ctx = cvs.getContext("2d");
      if (ctx) {
        ctx.drawImage(vid, 0, 0, cvs.width, cvs.height);
        setCapturedPreview(cvs.toDataURL("image/jpeg", 0.85));
      }
    }
    await executeScan();
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCapturedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);

    const inferred = inferMaterialFromFilename(file.name);
    const matchingPreset =
      WASTE_PRESETS.find((p) => p.material === inferred) ?? WASTE_PRESETS[0];
    applyPreset(matchingPreset);
    await executeScan({
      mat: matchingPreset.material,
      en: matchingPreset.name_en,
      ar: matchingPreset.name_ar,
      bat: matchingPreset.battery_detected,
      pharma: Boolean(matchingPreset.pharma_mode),
    });
  }

  const activeChute = lastResult?.decision.stream ?? null;

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10">
        {/* Top Header + Bin Target Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#047857] dark:text-[#34D399] mb-2">
              {t.simulator.kicker}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1A14] dark:text-[#F1F5F3] mb-3">
              {t.simulator.title}
            </h1>
            <p className="text-sm sm:text-base text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
              {t.simulator.subtitle}
            </p>
          </div>

          <div className="min-w-[260px]">
            <label
              htmlFor="sim-target-bin"
              className="block text-xs font-medium text-[#5B6D63] dark:text-[#8BA095] mb-1.5"
            >
              {t.simulator.targetBinLabel}
            </label>
            <select
              id="sim-target-bin"
              value={selectedBinId}
              onChange={(e) => onSelectBinId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-white dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE]"
            >
              {bins.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {lang === "ar" ? b.name_ar : b.name_en} ({b.fill_pct}%)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Webcam & Photo Upload Scanner Panel */}
        <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-xl border border-dashed border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] overflow-hidden flex items-center justify-center relative">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : capturedPreview ? (
                <img
                  src={capturedPreview}
                  alt="Captured waste sample"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-6 space-y-2">
                  <Camera className="w-10 h-10 text-[#059669] dark:text-[#34D399] mx-auto" />
                  <p className="text-xs sm:text-sm font-medium text-[#3F4E46] dark:text-[#A9BCB2]">
                    {t.simulator.cameraTitle}
                  </p>
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.simulator.cameraTitle}
            </h2>
            <div className="flex flex-wrap gap-3">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:text-[#052E1E] text-white cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t.simulator.startCamera}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={captureCameraFrame}
                    disabled={scanning}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#059669] hover:bg-[#047857] text-white cursor-pointer"
                  >
                    <ScanLine className="w-4 h-4" />
                    <span>{t.simulator.captureClassify}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#CBD5CF] dark:border-[#27382F] text-[#3F4E46] dark:text-[#A9BCB2] cursor-pointer"
                  >
                    <VideoOff className="w-4 h-4" />
                    <span>{t.simulator.stopCamera}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE] hover:border-[#059669] cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#059669] dark:text-[#34D399]" />
                <span>{t.simulator.uploadImage}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
            </div>

            {cameraError && (
              <div
                role="status"
                className="p-3 rounded-lg border border-amber-300/70 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200"
              >
                {cameraError}
              </div>
            )}

            {capturedPreview && lastResult && (
              <div className="flex items-center gap-2 text-xs font-medium text-[#047857] dark:text-[#34D399]">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {t.simulator.detectedStatus} ({lastResult.fired_rule_id})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Main Simulator Grid: 10+1 Presets + Chutes & Audit Log */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="text-xs font-semibold text-[#5B6D63] dark:text-[#8BA095] mb-3">
                {t.simulator.presetsLabel}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {WASTE_PRESETS.map((preset) => {
                  const selected =
                    material === preset.material && itemNameEn === preset.name_en;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`text-start p-3 rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? "border-[#059669] dark:border-[#34D399] bg-emerald-50/70 dark:bg-emerald-950/30"
                          : "border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] hover:border-[#9EB3A8]"
                      }`}
                    >
                      <div className="text-[11px] font-mono text-[#047857] dark:text-[#34D399] font-semibold">
                        {preset.code}
                      </div>
                      <div className="text-xs font-bold text-[#0F1A14] dark:text-[#F1F5F3] truncate">
                        {lang === "ar" ? preset.name_ar : preset.name_en}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
              <div className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                {t.simulator.customParams}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="sim-material"
                    className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1.5"
                  >
                    {t.simulator.materialLabel}
                  </label>
                  <select
                    id="sim-material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value as WasteMaterial)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                  >
                    {WASTE_PRESETS.map((p) => (
                      <option key={p.id} value={p.material}>
                        {lang === "ar" ? p.name_ar : p.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sim-weight"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1.5"
                  >
                    <span>{t.simulator.weightLabel}</span>
                    <span className="font-mono tabular-nums">{weightGrams}g</span>
                  </label>
                  <input
                    id="sim-weight"
                    type="range"
                    min={15}
                    max={900}
                    step={5}
                    value={weightGrams}
                    onChange={(e) => setWeightGrams(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sim-contam"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1.5"
                  >
                    <span>{t.simulator.contaminationLabel}</span>
                    <span className="font-mono tabular-nums">{contamination}%</span>
                  </label>
                  <input
                    id="sim-contam"
                    type="range"
                    min={0}
                    max={100}
                    value={contamination}
                    onChange={(e) => setContamination(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sim-moisture"
                    className="flex justify-between text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1.5"
                  >
                    <span>{t.simulator.moistureLabel}</span>
                    <span className="font-mono tabular-nums">{moisture}%</span>
                  </label>
                  <input
                    id="sim-moisture"
                    type="range"
                    min={0}
                    max={100}
                    value={moisture}
                    onChange={(e) => setMoisture(Number(e.target.value))}
                    className="w-full accent-[#059669]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasLiquid}
                    onChange={(e) => setHasLiquid(e.target.checked)}
                    className="w-4 h-4 accent-[#059669]"
                  />
                  <span>{t.simulator.liquidLabel}</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={batteryDetected}
                    onChange={(e) => setBatteryDetected(e.target.checked)}
                    className="w-4 h-4 accent-rose-600"
                  />
                  <span>{t.simulator.batteryLabel}</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pharmaMode}
                    onChange={(e) => setPharmaMode(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                  <span>{t.simulator.pharmaLabel}</span>
                </label>
              </div>

              <button
                type="button"
                onClick={() => executeScan()}
                disabled={scanning}
                data-testid="smart-bin-scan-btn"
                className="w-full py-3.5 px-5 rounded-lg text-sm font-bold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#052E1E] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ScanLine className="w-4 h-4" />
                <span>{scanning ? t.simulator.scanning : t.simulator.scanBtn}</span>
              </button>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-lg text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800"
                >
                  {errorMsg}
                </div>
              )}
            </div>
          </div>

          {/* Right Chutes + Python Decision + Session Wallet + Audit Log */}
          <div className="lg:col-span-6 space-y-5">
            <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <span className="text-xs font-mono text-[#047857] dark:text-[#34D399] font-semibold">
                    {selectedBin.id}
                  </span>
                  <h3 className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                    {lang === "ar" ? selectedBin.name_ar : selectedBin.name_en}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onResetBinCapacity(selectedBin.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#5B6D63] hover:text-[#059669] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.simulator.emptyBinBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    id: "recyclable" as const,
                    label: t.simulator.chuteA,
                    pct: selectedBin.recyclable_fill_pct,
                    bar: "bg-sky-600",
                    activeClass:
                      "border-sky-600 bg-sky-50/70 dark:bg-sky-950/40 ring-2 ring-sky-500/30",
                  },
                  {
                    id: "organic" as const,
                    label: t.simulator.chuteB,
                    pct: selectedBin.organic_fill_pct,
                    bar: "bg-emerald-600",
                    activeClass:
                      "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-500/30",
                  },
                  {
                    id: "general" as const,
                    label: t.simulator.chuteC,
                    pct: selectedBin.general_fill_pct,
                    bar: "bg-slate-600",
                    activeClass:
                      "border-slate-500 bg-slate-100/80 dark:bg-slate-800/50 ring-2 ring-slate-400/30",
                  },
                ].map((chute) => {
                  const isActive = activeChute === chute.id;
                  return (
                    <div
                      key={chute.id}
                      data-active={isActive ? "true" : "false"}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isActive
                          ? chute.activeClass
                          : "border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0B110E]"
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#0F1A14] dark:text-[#ECF2EE] mb-1 truncate">
                        {chute.label}
                      </div>
                      <div className="text-xl font-bold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3] mb-2">
                        {chute.pct}%
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#E6ECE9] dark:bg-[#1B2720] overflow-hidden">
                        <div className={`h-full ${chute.bar}`} style={{ width: `${chute.pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {lastResult && (
                <div
                  data-testid="smart-bin-decision"
                  className="mt-5 p-4 rounded-xl border border-[#CBD5CF] dark:border-[#24332B] bg-[#F8FAF9] dark:bg-[#0D1410] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-md border text-xs font-semibold ${
                        getStreamMetadata(lastResult.decision.stream, lang).badgeClass
                      }`}
                    >
                      {getStreamMetadata(lastResult.decision.stream, lang).label}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#047857] dark:text-[#34D399]">
                      {lastResult.fired_rule_id} · {t.simulator.confidence}{" "}
                      {Math.round(lastResult.decision.confidence * 100)}%
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#3F4E46] dark:text-[#B4C4BC] leading-relaxed">
                    {lang === "ar"
                      ? lastResult.decision.recommendation_ar
                      : lastResult.decision.recommendation_en}
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E6ECE9] dark:border-[#1B2720] text-xs">
                    <div>
                      <div className="text-[#5B6D63] dark:text-[#8BA095]">{t.simulator.pathway}</div>
                      <div className="font-semibold text-[#0F1A14] dark:text-[#ECF2EE]">
                        {lang === "ar"
                          ? lastResult.decision.pathway_ar
                          : lastResult.decision.pathway_en}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5B6D63] dark:text-[#8BA095]">
                        {t.simulator.pointsEarned}
                      </div>
                      <div className="font-bold font-mono tabular-nums text-[#047857] dark:text-[#34D399]">
                        +{lastResult.decision.points_awarded}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5B6D63] dark:text-[#8BA095]">
                        {t.simulator.valueEgp}
                      </div>
                      <div className="font-bold font-mono tabular-nums text-[#0F1A14] dark:text-[#ECF2EE]">
                        {lastResult.decision.economic_value_egp} EGP
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Session Points Summary + Link to Customer Dashboard */}
            <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <QrCode className="w-8 h-8 text-[#059669] dark:text-[#34D399]" />
                <div>
                  <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                    {t.simulator.walletTitle} · {t.simulator.tierLabel} {tier.level}
                  </div>
                  <div className="text-xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
                    {ecoPoints.toLocaleString()} pts
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("dashboard")}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#059669] text-[#047857] dark:text-[#34D399] hover:bg-[#059669] hover:text-white cursor-pointer"
              >
                {t.simulator.openDashboardBtn}
              </button>
            </div>

            {/* Live Audit Log */}
            <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815]">
              <h3 className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-3">
                {t.simulator.logTitle}
              </h3>
              {sortingLog.length === 0 ? (
                <p className="text-xs text-[#5B6D63] dark:text-[#8BA095]">{t.simulator.logEmpty}</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {sortingLog.slice(0, 8).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#E6ECE9] dark:border-[#1B2720] text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#0F1A14] dark:text-[#ECF2EE] truncate">
                          {lang === "ar" ? entry.itemNameAr : entry.itemNameEn}
                        </div>
                        <div className="font-mono text-[11px] text-[#5B6D63] dark:text-[#8BA095]">
                          {entry.binId} · {entry.ruleId} · {entry.timestamp}
                        </div>
                      </div>
                      <span className="font-mono font-bold tabular-nums text-[#047857] dark:text-[#34D399] shrink-0">
                        +{entry.points}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
