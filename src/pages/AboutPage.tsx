import { GraduationCap } from "lucide-react";
import type { Language } from "../types/hayah";
import { TEAM_MEMBERS } from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface AboutPageProps {
  lang: Language;
}

export function AboutPage({ lang }: AboutPageProps) {
  const t = getCopy(lang);

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-14">
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-medium text-[#047857] dark:text-[#34D399] mb-2">
            {t.proposal.kicker}
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1A14] dark:text-[#F1F5F3] mb-3">
            {t.proposal.title}
          </h1>
          <p className="text-sm sm:text-base text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
            {t.proposal.subtitle}
          </p>
        </div>

        {/* 4 Competition Tracks */}
        <div>
          <h2 className="text-xl font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-5">
            {t.proposal.tracksTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.proposal.tracks.map((tr) => (
              <div
                key={tr.code}
                className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2.5"
              >
                <span className="text-xs font-mono font-bold text-[#059669] dark:text-[#34D399]">
                  TRACK {tr.code}
                </span>
                <h3 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {tr.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                  {tr.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Business Model Canvas */}
        <div>
          <h2 className="text-xl font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-5">
            {t.proposal.bmcTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {t.proposal.bmcBlocks.map((block) => (
              <div
                key={block.title}
                className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-2"
              >
                <h3 className="text-sm font-bold text-[#047857] dark:text-[#34D399]">
                  {block.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                  {block.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* UN SDGs & Team */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.proposal.sdgsTitle}
            </h2>
            <div className="space-y-3">
              {t.proposal.sdgs.map((sdg) => (
                <div
                  key={sdg.num}
                  className="p-3.5 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0B110E] flex items-center gap-3"
                >
                  <span className="font-mono font-bold text-xs text-[#047857] dark:text-[#34D399] shrink-0">
                    {sdg.num}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[#0F1A14] dark:text-[#ECF2EE]">
                    {sdg.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <div className="flex items-start gap-2.5">
              <GraduationCap className="w-5 h-5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                  {t.proposal.teamTitle}
                </h2>
                <p className="text-xs text-[#5B6D63] dark:text-[#8BA095] mt-1">
                  {t.proposal.supervisors}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.name_en}
                  className="p-3.5 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0B110E]"
                >
                  <div className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                    {lang === "ar" ? member.name_ar : member.name_en}
                  </div>
                  <div className="text-xs text-[#5B6D63] dark:text-[#8BA095] mt-0.5">
                    {lang === "ar" ? member.role_ar : member.role_en}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
