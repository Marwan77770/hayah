import { useState } from "react";
import {
  Apple,
  Award,
  CheckCircle2,
  Coins,
  Gift,
  Leaf,
  LogOut,
  MapPin,
  QrCode,
  Recycle,
  ScanLine,
  Trash2,
} from "lucide-react";
import type {
  Language,
  PageId,
  PortalRole,
  RedemptionHistoryEntry,
  RewardCategory,
  SmartBinNode,
  SortingLogEntry,
  UserAccount,
} from "../types/hayah";
import {
  CAMPUS_LEADERBOARD,
  filterRewardsByCategory,
  getStreamMetadata,
  REWARD_OFFERS,
} from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";
import { QrCodeSvg } from "../components/QrCodeSvg";

interface CustomerDashboardProps {
  lang: Language;
  user: UserAccount;
  ecoPoints: number;
  earnedPoints: number;
  redeemedPoints: number;
  recyclableKg: number;
  organicKg: number;
  redemptions: RedemptionHistoryEntry[];
  sortingLog: SortingLogEntry[];
  bins: SmartBinNode[];
  onRedeemOffer: (offerId: string, partnerEn: string, partnerAr: string, cost: number) => void;
  onInspectBin: (bin: SmartBinNode) => void;
  onSwitchDashboardRole: (role: PortalRole) => void;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
}

export function CustomerDashboard({
  lang,
  user,
  ecoPoints,
  earnedPoints,
  redeemedPoints,
  recyclableKg,
  organicKg,
  redemptions,
  sortingLog,
  bins,
  onRedeemOffer,
  onInspectBin,
  onSwitchDashboardRole,
  onNavigate,
  onLogout,
}: CustomerDashboardProps) {
  const t = getCopy(lang);
  const [category, setCategory] = useState<RewardCategory>("all");
  const [redeemedToast, setRedeemedToast] = useState<string | null>(null);

  const co2AvoidedKg = Number((recyclableKg * 1.15 + organicKg * 0.45).toFixed(1));
  const filteredOffers = filterRewardsByCategory(REWARD_OFFERS, category);

  const categories: Array<{ id: RewardCategory; label: string }> = [
    { id: "all", label: t.dashboards.customer.categories.all },
    { id: "food", label: t.dashboards.customer.categories.food },
    { id: "beauty", label: t.dashboards.customer.categories.beauty },
    { id: "shopping", label: t.dashboards.customer.categories.shopping },
    { id: "sports", label: t.dashboards.customer.categories.sports },
    { id: "entertainment", label: t.dashboards.customer.categories.entertainment },
  ];

  const userFacultyBonus = Math.max(0, earnedPoints - 1720);

  return (
    <div className="bg-[#F8FAF9] dark:bg-[#0B110E] min-h-[85vh]">
      {/* Emerald Dashboard Header */}
      <div className="bg-gradient-to-r from-[#06281E] via-[#072B20] to-[#0A3A2B] text-white border-b border-[#0E4836]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="text-[11px] font-mono tracking-wider text-emerald-300 font-semibold uppercase mb-1">
              {t.dashboards.customer.kicker}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.dashboards.customer.welcome}, {user.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/75 mt-1">
              {t.dashboards.prototypeNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSwitchDashboardRole("host")}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-white/25 bg-white/5 hover:bg-white/15 text-white whitespace-nowrap cursor-pointer"
            >
              {t.dashboards.switchToHost}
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

      {/* Main Body */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Top Row: QR Code Card + 3 Points KPIs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] flex flex-col sm:flex-row items-center gap-5 shadow-xs">
            <QrCodeSvg value={user.memberCode} size={126} />
            <div className="space-y-1.5 text-center sm:text-start">
              <div className="text-[11px] font-mono tracking-wider text-[#5B6D63] dark:text-[#8BA095] font-semibold uppercase">
                {t.dashboards.customer.qrTitle}
              </div>
              <div className="text-lg font-extrabold text-[#0F1A14] dark:text-[#F1F5F3]">
                {user.fullName}
              </div>
              <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                {t.dashboards.customer.accountType}: {t.utility.roles.customer}
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E6F4EE] dark:bg-[#112A20] text-[#047857] dark:text-[#34D399] font-mono text-xs font-bold">
                <QrCode className="w-3.5 h-3.5" />
                <span>{user.memberCode}</span>
              </div>
              <p className="text-xs text-[#5B6D63] dark:text-[#8BA095] pt-1 leading-relaxed">
                {t.dashboards.customer.qrHint}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-xs space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
                <Coins className="w-4 h-4" />
              </div>
              <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                {t.dashboards.customer.currentPoints}
              </div>
              <div
                data-testid="customer-current-points"
                className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]"
              >
                {ecoPoints.toLocaleString()}
              </div>
            </div>

            <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-xs space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
                <Recycle className="w-4 h-4" />
              </div>
              <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                {t.dashboards.customer.totalEarned}
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
                {earnedPoints.toLocaleString()}
              </div>
            </div>

            <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-xs space-y-2">
              <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
                <Gift className="w-4 h-4" />
              </div>
              <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                {t.dashboards.customer.redeemedPoints}
              </div>
              <div
                data-testid="customer-redeemed-points"
                className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]"
              >
                {redeemedPoints.toLocaleString()}
              </div>
              <p className="text-[11px] text-[#5B6D63] dark:text-[#8BA095] leading-snug">
                {t.dashboards.customer.redeemNote}
              </p>
            </div>
          </div>
        </div>

        {/* Second Row: 3 Material Impact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-xs space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Recycle className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.customer.recyclableSorted}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {recyclableKg.toFixed(1)} kg
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-xs space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Apple className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.customer.foodDiverted}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {organicKg.toFixed(1)} kg
            </div>
          </div>

          <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-xs space-y-2">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <div className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
              {t.dashboards.customer.co2Avoided}
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums text-[#0F1A14] dark:text-[#F1F5F3]">
              {co2AvoidedKg} kg
            </div>
          </div>
        </div>

        {/* Third Row: Rewards & Offers + Redemption History */}
        <div className="p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                {t.dashboards.customer.rewardsTitle}
              </h2>
              <p className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                {t.dashboards.customer.rewardsSub}
              </p>
            </div>
            {redeemedToast && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-[#059669] text-xs font-semibold text-[#047857] dark:text-[#34D399]">
                <CheckCircle2 className="w-4 h-4" />
                <span>{redeemedToast}</span>
              </div>
            )}
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Reward categories">
            {categories.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#059669] border-[#059669] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                      : "border-[#DCE3DF] dark:border-[#24332B] text-[#3F4E46] dark:text-[#A9BCB2] hover:border-[#059669]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Offers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOffers.map((offer) => {
              const canRedeem = ecoPoints >= offer.cost;
              return (
                <div
                  key={offer.id}
                  className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0D1310] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-8 h-8 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#047857] dark:text-[#34D399] font-mono text-xs font-bold flex items-center justify-center">
                        {offer.iconCode}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#E6F4EE] dark:bg-[#112A20] text-[#047857] dark:text-[#34D399] text-[11px] font-semibold">
                        {t.dashboards.customer.categories[offer.category]}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {lang === "ar" ? offer.title_ar : offer.title_en}
                    </h3>
                    <p className="text-xs text-[#5B6D63] dark:text-[#8BA095]">
                      {lang === "ar" ? offer.offer_ar : offer.offer_en}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="font-bold text-[#059669] dark:text-[#34D399]">
                        {offer.cost} pts
                      </span>
                      <span className="text-[#5B6D63] dark:text-[#8BA095]">{offer.expires}</span>
                    </div>
                    <button
                      type="button"
                      disabled={!canRedeem}
                      onClick={() => {
                        onRedeemOffer(offer.id, offer.title_en, offer.title_ar, offer.cost);
                        setRedeemedToast(t.dashboards.customer.redeemedToast);
                      }}
                      data-testid={`redeem-${offer.id}`}
                      className="w-full py-2 px-3 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] disabled:opacity-45 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>{t.dashboards.customer.redeemBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Redemption History */}
          <div className="pt-4 border-t border-[#E6ECE9] dark:border-[#1B2720] space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.dashboards.customer.historyTitle}
            </h3>
            <div className="space-y-2">
              {redemptions.map((entry) => (
                <div
                  key={entry.id}
                  className="px-4 py-2.5 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0B110E] flex items-center justify-between gap-4 text-xs"
                >
                  <span className="font-semibold text-[#0F1A14] dark:text-[#ECF2EE]">
                    {lang === "ar" ? entry.partner_ar : entry.partner_en}
                  </span>
                  <span className="font-mono text-[#5B6D63] dark:text-[#8BA095]">
                    {entry.date}
                  </span>
                  <span className="font-mono font-bold text-[#059669] dark:text-[#34D399]">
                    {entry.pointsDelta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fourth Row: Recent Activity + Profile Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                {t.dashboards.customer.recentActivity}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("smart-bin")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] cursor-pointer"
              >
                <ScanLine className="w-3.5 h-3.5" />
                <span>{t.dashboards.customer.goSmartBin}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {sortingLog.slice(0, 6).map((item) => {
                const Icon =
                  item.stream === "organic"
                    ? Apple
                    : item.stream === "general"
                    ? Trash2
                    : Recycle;
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0B110E] flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-[#0F1A14] dark:text-[#F1F5F3] truncate">
                          {lang === "ar" ? item.itemNameAr : item.itemNameEn}
                        </div>
                        <div className="text-[#5B6D63] dark:text-[#8BA095] truncate">
                          {getStreamMetadata(item.stream, lang).label} · {item.binId}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-[#059669] dark:text-[#34D399] shrink-0">
                      +{item.points}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-3">
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.dashboards.customer.profileTitle}
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720]">
                <div className="text-[#5B6D63] dark:text-[#8BA095]">
                  {t.dashboards.customer.accountType}
                </div>
                <div className="font-bold text-[#0F1A14] dark:text-[#F1F5F3] mt-0.5">
                  {t.utility.roles.customer}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720]">
                <div className="text-[#5B6D63] dark:text-[#8BA095]">
                  {t.dashboards.customer.emailLabel}
                </div>
                <div className="font-mono font-semibold text-[#0F1A14] dark:text-[#F1F5F3] mt-0.5 break-all">
                  {user.email}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720]">
                <div className="text-[#5B6D63] dark:text-[#8BA095]">
                  {t.dashboards.customer.memberSinceLabel}
                </div>
                <div className="font-mono font-semibold text-[#0F1A14] dark:text-[#F1F5F3] mt-0.5">
                  {user.memberSince}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fifth Row: Nearby Smart Bins + Campus Faculty Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
            <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.dashboards.customer.nearbyBinsTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {bins.slice(0, 3).map((bin) => (
                <div
                  key={bin.id}
                  className="p-4 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0D1310] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                      {bin.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        bin.status === "almost_full"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      }`}
                    >
                      {t.dashboards.statuses[bin.status]}
                    </span>
                  </div>
                  <div className="text-xs text-[#3F4E46] dark:text-[#A9BCB2] flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span className="line-clamp-2">
                      {lang === "ar" ? bin.name_ar : bin.name_en}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#DCE3DF] dark:bg-[#1E2B24] overflow-hidden">
                    <div
                      className="h-full bg-[#059669]"
                      style={{ width: `${bin.fill_pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectBin(bin)}
                    className="w-full py-1.5 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] text-[#0F1A14] dark:text-[#ECF2EE] hover:border-[#059669] cursor-pointer"
                  >
                    {t.dashboards.viewDetails}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#059669] dark:text-[#34D399]" />
              <h2 className="text-base font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                {t.dashboards.customer.leaderboardTitle}
              </h2>
            </div>
            <div className="space-y-2">
              {CAMPUS_LEADERBOARD.map((row) => {
                const pts = row.rank === 1 ? row.points + userFacultyBonus : row.points;
                return (
                  <div
                    key={row.rank}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-[#E6ECE9] dark:border-[#1B2720] bg-[#F8FAF9] dark:bg-[#0B110E] text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-[#059669] dark:text-[#34D399]">
                        #{row.rank}
                      </span>
                      <span className="font-semibold text-[#0F1A14] dark:text-[#F1F5F3] truncate">
                        {lang === "ar" ? row.faculty_ar : row.faculty_en}
                      </span>
                    </div>
                    <span className="font-mono font-bold tabular-nums text-[#047857] dark:text-[#34D399] shrink-0">
                      {pts.toLocaleString()} pts
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
