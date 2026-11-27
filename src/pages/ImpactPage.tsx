import type { Language, SmartBinNode } from "../types/hayah";
import { FleetAndImpactSection } from "../components/FleetAndImpactSection";
import { getCopy } from "../utils/i18n";

interface ImpactPageProps {
  lang: Language;
  bins: SmartBinNode[];
  onSimulateSurge: () => void;
  onResetFleet: () => void;
  onCollectBins: (binIds: string[]) => void;
}

export function ImpactPage({
  lang,
  bins,
  onSimulateSurge,
  onResetFleet,
  onCollectBins,
}: ImpactPageProps) {
  const t = getCopy(lang);
  return (
    <div>
      <FleetAndImpactSection
        lang={lang}
        bins={bins}
        onSimulateSurge={onSimulateSurge}
        onResetFleet={onResetFleet}
        onCollectBins={onCollectBins}
      />

      <section className="py-12 border-b border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0B110E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <h2 className="text-xl font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-6">
            {t.proposal.sdgsTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.proposal.sdgs.map((sdg) => (
              <div
                key={sdg.num}
                className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815]"
              >
                <div className="text-xs font-mono font-bold text-[#059669] dark:text-[#34D399] mb-1">
                  {sdg.num}
                </div>
                <div className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {sdg.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
