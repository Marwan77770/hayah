import { ArrowLeft, ArrowRight, Building2, Cpu, Recycle, Route, ScanLine, Truck, User } from "lucide-react";
import type { Language, PageId, PortalRole, UserAccount } from "../types/hayah";
import { LOVABLE_SMART_BIN_IMAGE } from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface HomePageProps {
  lang: Language;
  currentUser: UserAccount | null;
  onNavigate: (page: PageId, roleHint?: PortalRole) => void;
}

export function HomePage({ lang, currentUser, onNavigate }: HomePageProps) {
  const t = getCopy(lang);
  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#06281E] via-[#072B20] to-[#041811] text-white border-b border-[#0E3F30]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 75% 35%, rgba(16, 185, 129, 0.35), transparent 55%), radial-gradient(circle at 20% 80%, rgba(5, 150, 105, 0.28), transparent 45%)",
          }}
        />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-block px-3 py-1 rounded-lg border border-emerald-400/30 bg-emerald-950/50 text-xs font-medium text-emerald-200">
                {t.home.kicker}
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] text-balance">
                {t.home.title}
              </h1>

              <p className="text-base sm:text-lg text-emerald-100/85 max-w-2xl leading-relaxed">
                {t.home.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate(currentUser ? "dashboard" : "auth")}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#059669] hover:bg-[#10B981] text-white text-sm font-bold shadow-lg cursor-pointer transition-colors"
                >
                  <span>{currentUser ? t.home.dashboardBtn : t.home.primaryBtn}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("journey")}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  <span>{t.home.secondaryBtn}</span>
                </button>
              </div>

              {/* Crisp Journey Tag Strip (Zero-Pill style: subtle rounded-lg) */}
              <div className="flex flex-wrap gap-2 pt-2">
                {t.home.journeyChips.map((chip, idx) => (
                  <span
                    key={chip}
                    className="px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 text-[11px] font-medium text-emerald-100/90"
                  >
                    <span className="font-mono text-emerald-300 me-1">0{idx + 1}</span>
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="rounded-xl overflow-hidden border border-white/15 bg-[#03140E] shadow-2xl">
                <img
                  src={LOVABLE_SMART_BIN_IMAGE}
                  alt={t.home.binCaption}
                  className="w-full h-auto object-cover"
                />
                <figcaption className="px-4 py-3 text-xs text-emerald-100/80 border-t border-white/10">
                  {t.home.binCaption}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="py-12 border-b border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#0D1310]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {t.home.kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815]"
              >
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#059669] dark:text-[#34D399] mb-1">
                  {kpi.value}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#3F4E46] dark:text-[#A9BCB2]">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Role Account Onboarding Preview */}
      <section className="py-16 border-b border-[#DCE3DF] dark:border-[#1E2B24]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-2">
              {t.home.portalsTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
              {t.home.portalsSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(["customer", "host", "collector"] as const).map((role) => {
              const info = t.auth.roles[role];
              const Icon = role === "customer" ? User : role === "host" ? Building2 : Truck;
              return (
                <div
                  key={role}
                  className="p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] flex flex-col justify-between gap-5 hover:border-[#059669] transition-colors"
                >
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {info.title}
                    </h3>
                    <p className="text-sm text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                      {info.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("auth", role)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#059669] dark:text-[#34D399] hover:underline cursor-pointer"
                  >
                    <span>{t.auth.continueBtn}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deep Feature Modules Tour */}
      <section className="py-16 bg-white dark:bg-[#0D1310]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.home.exploreCards.map((card) => {
              const Icon =
                card.id === "smart-bin"
                  ? ScanLine
                  : card.id === "expert-system"
                  ? Cpu
                  : card.id === "impact"
                  ? Route
                  : Recycle;
              return (
                <div
                  key={card.id}
                  className="p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#111815] flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <Icon className="w-6 h-6 text-[#059669] dark:text-[#34D399]" />
                    <h3 className="text-lg font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(card.id)}
                    className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold border border-[#059669] text-[#047857] dark:text-[#34D399] hover:bg-[#059669] hover:text-white dark:hover:bg-[#10B981] dark:hover:text-[#052E1E] transition-colors cursor-pointer"
                  >
                    {card.cta}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
