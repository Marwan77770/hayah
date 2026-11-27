import { Cpu, ArrowLeft, ArrowRight } from "lucide-react";
import type { Language, PageId } from "../types/hayah";
import { getStreamMetadata, WASTE_PRESETS } from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface WasteJourneyPageProps {
  lang: Language;
  onNavigate: (page: PageId) => void;
}

export function WasteJourneyPage({ lang, onNavigate }: WasteJourneyPageProps) {
  const t = getCopy(lang);
  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-medium text-[#047857] dark:text-[#34D399] mb-2">
            {t.journey.kicker}
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1A14] dark:text-[#F1F5F3] mb-3">
            {t.journey.title}
          </h1>
          <p className="text-sm sm:text-base text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
            {t.journey.subtitle}
          </p>
        </div>

        {/* 8 Stages Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.journey.stages.map((st) => (
            <div
              key={st.step}
              className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2.5"
            >
              <div className="text-xs font-mono font-bold text-[#059669] dark:text-[#34D399]">
                STAGE {st.step}
              </div>
              <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                {st.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                {st.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Edge Hardware Architecture */}
        <div className="p-6 sm:p-8 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815] space-y-6">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-[#059669] dark:text-[#34D399]" />
            <h2 className="text-xl font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.journey.hardwareTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.journey.hardwareItems.map((hw) => (
              <div
                key={hw.code}
                className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#0D1310] space-y-1.5"
              >
                <div className="text-[11px] font-mono font-bold text-[#059669] dark:text-[#34D399]">
                  {hw.code}
                </div>
                <div className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {hw.title}
                </div>
                <p className="text-xs text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                  {hw.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 10+1 AI Taxonomy Matrix */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.journey.taxonomyTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("smart-bin")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <span>{t.home.exploreCards[0].cta}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WASTE_PRESETS.map((preset) => {
              const stream =
                preset.material === "biological"
                  ? "organic"
                  : preset.material === "cardboard" ||
                    preset.material === "battery" ||
                    preset.material === "shoes" ||
                    preset.material === "clothes" ||
                    preset.material === "trash"
                  ? "general"
                  : "recyclable";
              const meta = getStreamMetadata(stream, lang);
              return (
                <div
                  key={preset.id}
                  className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-mono text-[#047857] dark:text-[#34D399] font-semibold">
                      {preset.code} · {lang === "ar" ? preset.category_ar : preset.category_en}
                    </div>
                    <div className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {lang === "ar" ? preset.name_ar : preset.name_en}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold shrink-0 ${meta.badgeClass}`}
                  >
                    {stream.toUpperCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
