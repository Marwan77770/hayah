import { useEffect, useState } from "react";
import type {
  CollectionRequestItem,
  Language,
  PageId,
  PortalRole,
  RecyclingTransaction,
  RedemptionHistoryEntry,
  SmartBinNode,
  SortingLogEntry,
  ThemeMode,
  UserAccount,
  WasteExpertResult,
  WasteStream,
} from "./types/hayah";
import {
  advanceCollectionStatus,
  applyCapacityBump,
  DEFAULT_DEMO_ACCOUNTS,
  INITIAL_COLLECTION_REQUESTS,
  INITIAL_FLEET_BINS,
  INITIAL_RECYCLING_TRANSACTIONS,
  INITIAL_REDEMPTION_HISTORY,
} from "./utils/hayahLogic";
import { TopBar } from "./components/TopBar";
import { Footer } from "./components/Footer";
import { FloatingChatbot } from "./components/FloatingChatbot";
import { BinDetailsModal } from "./components/BinDetailsModal";
import { HomePage } from "./pages/HomePage";
import { WasteJourneyPage } from "./pages/WasteJourneyPage";
import { SmartBinPage } from "./pages/SmartBinPage";
import { ExpertSystemPage } from "./pages/ExpertSystemPage";
import { ImpactPage } from "./pages/ImpactPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { AuthPage } from "./pages/AuthPage";
import { CustomerDashboard } from "./pages/CustomerDashboard";
import { HostDashboard } from "./pages/HostDashboard";
import { CollectorDashboard } from "./pages/CollectorDashboard";

const STORAGE_KEYS = {
  lang: "hayah_lang",
  theme: "hayah_theme",
  accounts: "hayah_accounts_v2",
  currentUser: "hayah_current_user_v2",
  points: "hayah_eco_points_v2",
  earned: "hayah_earned_points_v2",
  redeemed: "hayah_redeemed_points_v2",
  recKg: "hayah_rec_kg_v2",
  orgKg: "hayah_org_kg_v2",
};

const VALID_PAGES: PageId[] = [
  "home",
  "journey",
  "smart-bin",
  "expert-system",
  "impact",
  "about",
  "contact",
  "auth",
  "dashboard",
];

function getInitialPage(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (VALID_PAGES.includes(hash as PageId)) {
    return hash as PageId;
  }
  return "home";
}

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    return saved === "en" ? "en" : "ar";
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === "dark" ? "dark" : "light";
  });

  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);
  const [authRoleHint, setAuthRoleHint] = useState<PortalRole | null>(null);

  const [accounts, setAccounts] = useState<UserAccount[]>(() =>
    readStoredJson<UserAccount[]>(STORAGE_KEYS.accounts, DEFAULT_DEMO_ACCOUNTS)
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    readStoredJson<UserAccount | null>(STORAGE_KEYS.currentUser, null)
  );
  const [dashboardRoleView, setDashboardRoleView] = useState<PortalRole>("customer");

  // Shared Eco Economy State (Customer Dashboard + Smart Bin + Collector Sync)
  const [ecoPoints, setEcoPoints] = useState<number>(() =>
    readStoredJson<number>(STORAGE_KEYS.points, 1250)
  );
  const [earnedPoints, setEarnedPoints] = useState<number>(() =>
    readStoredJson<number>(STORAGE_KEYS.earned, 1720)
  );
  const [redeemedPoints, setRedeemedPoints] = useState<number>(() =>
    readStoredJson<number>(STORAGE_KEYS.redeemed, 470)
  );
  const [recyclableKg, setRecyclableKg] = useState<number>(() =>
    readStoredJson<number>(STORAGE_KEYS.recKg, 12.0)
  );
  const [organicKg, setOrganicKg] = useState<number>(() =>
    readStoredJson<number>(STORAGE_KEYS.orgKg, 6.7)
  );

  const [redemptions, setRedemptions] = useState<RedemptionHistoryEntry[]>(
    INITIAL_REDEMPTION_HISTORY
  );

  const [bins, setBins] = useState<SmartBinNode[]>(INITIAL_FLEET_BINS);
  const [selectedBinId, setSelectedBinId] = useState<string>("BIN-001");
  const [inspectedBin, setInspectedBin] = useState<SmartBinNode | null>(null);

  const [collectionRequests, setCollectionRequests] = useState<CollectionRequestItem[]>(
    INITIAL_COLLECTION_REQUESTS
  );
  const [transactions, setTransactions] = useState<RecyclingTransaction[]>(
    INITIAL_RECYCLING_TRANSACTIONS
  );

  const [sortingLog, setSortingLog] = useState<SortingLogEntry[]>([
    {
      id: "seed-1",
      timestamp: "09:15",
      itemNameEn: "Plastic Bottle",
      itemNameAr: "زجاجة بلاستيك",
      stream: "recyclable",
      binId: "BIN-001",
      ruleId: "R-REC-01",
      points: 10,
      co2Kg: 0.4,
      valueEgp: 2.5,
    },
    {
      id: "seed-2",
      timestamp: "10:02",
      itemNameEn: "Food Leftovers",
      itemNameAr: "بقايا طعام",
      stream: "organic",
      binId: "BIN-002",
      ruleId: "R-BIO-01",
      points: 6,
      co2Kg: 0.3,
      valueEgp: 1.4,
    },
    {
      id: "seed-3",
      timestamp: "11:18",
      itemNameEn: "Aluminium Can",
      itemNameAr: "عبوة ألومنيوم",
      stream: "recyclable",
      binId: "BIN-001",
      ruleId: "R-REC-01",
      points: 12,
      co2Kg: 0.6,
      valueEgp: 3.1,
    },
  ]);

  // Sync HTML attributes & localStorage
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.currentUser);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.points, JSON.stringify(ecoPoints));
    localStorage.setItem(STORAGE_KEYS.earned, JSON.stringify(earnedPoints));
    localStorage.setItem(STORAGE_KEYS.redeemed, JSON.stringify(redeemedPoints));
    localStorage.setItem(STORAGE_KEYS.recKg, JSON.stringify(recyclableKg));
    localStorage.setItem(STORAGE_KEYS.orgKg, JSON.stringify(organicKg));
  }, [ecoPoints, earnedPoints, redeemedPoints, recyclableKg, organicKg]);

  useEffect(() => {
    const onHashChange = () => setCurrentPage(getInitialPage());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function navigateTo(page: PageId, roleHint?: PortalRole, skipAuthCheck = false) {
    if (roleHint) {
      setAuthRoleHint(roleHint);
    } else if (page === "auth") {
      setAuthRoleHint(null);
    }
    if (page === "dashboard" && !currentUser && !skipAuthCheck) {
      setCurrentPage("auth");
      window.location.hash = "auth";
    } else {
      setCurrentPage(page);
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleRegisterSuccess(newAcc: UserAccount) {
    setAccounts((prev) => [newAcc, ...prev]);
    setCurrentUser(newAcc);
    setDashboardRoleView(newAcc.role);
    navigateTo("dashboard", undefined, true);
  }

  function handleLoginSuccess(acc: UserAccount) {
    setCurrentUser(acc);
    setDashboardRoleView(acc.role);
    navigateTo("dashboard", undefined, true);
  }

  function handleLogout() {
    setCurrentUser(null);
    navigateTo("home");
  }

  function handleSortCompleted(payload: {
    binId: string;
    itemNameEn: string;
    itemNameAr: string;
    result: WasteExpertResult;
    weightGrams: number;
  }) {
    const { decision, fired_rule_id } = payload.result;
    const kgDelta = Number((payload.weightGrams / 1000).toFixed(2));
    setEcoPoints((prev) => prev + decision.points_awarded);
    setEarnedPoints((prev) => prev + decision.points_awarded);
    if (decision.stream === "recyclable") {
      setRecyclableKg((prev) => Number((prev + Math.max(0.2, kgDelta)).toFixed(1)));
    } else if (decision.stream === "organic") {
      setOrganicKg((prev) => Number((prev + Math.max(0.2, kgDelta)).toFixed(1)));
    }

    setSortingLog((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        itemNameEn: payload.itemNameEn,
        itemNameAr: payload.itemNameAr,
        stream: decision.stream,
        binId: payload.binId,
        ruleId: fired_rule_id,
        points: decision.points_awarded,
        co2Kg: decision.co2_saved_kg,
        valueEgp: decision.economic_value_egp,
      },
      ...prev,
    ]);

    setBins((prevBins) =>
      prevBins.map((bin) => {
        if (bin.id !== payload.binId) return bin;
        const bumped = applyCapacityBump(
          {
            recyclable: bin.recyclable_fill_pct,
            organic: bin.organic_fill_pct,
            general: bin.general_fill_pct,
          },
          decision.stream,
          payload.weightGrams
        );
        const nextFill = Math.max(bumped.recyclable, bumped.organic, bumped.general);
        return {
          ...bin,
          recyclable_fill_pct: bumped.recyclable,
          organic_fill_pct: bumped.organic,
          general_fill_pct: bumped.general,
          fill_pct: nextFill,
          status:
            bin.status === "maintenance"
              ? "maintenance"
              : nextFill >= 80
              ? "almost_full"
              : "active",
          est_kg: Number((bin.est_kg + payload.weightGrams / 1000).toFixed(1)),
        };
      })
    );
  }

  function handleResetBinCapacity(binId: string) {
    setBins((prev) =>
      prev.map((b) =>
        b.id === binId
          ? {
              ...b,
              fill_pct: 12,
              recyclable_fill_pct: 12,
              organic_fill_pct: 8,
              general_fill_pct: 10,
              status: "active",
              est_kg: 9,
              last_collected_en: "Just now",
              last_collected_ar: "منذ قليل",
            }
          : b
      )
    );
  }

  function handleRedeemOffer(
    offerId: string,
    partnerEn: string,
    partnerAr: string,
    cost: number
  ) {
    if (ecoPoints < cost) return;
    setEcoPoints((prev) => prev - cost);
    setRedeemedPoints((prev) => prev + cost);
    setRedemptions((prev) => [
      {
        id: `red-${offerId}-${Date.now()}`,
        partner_en: partnerEn,
        partner_ar: partnerAr,
        date: new Date().toISOString().slice(0, 10),
        pointsDelta: -cost,
      },
      ...prev,
    ]);
  }

  function handleRequestPickup(bin: SmartBinNode) {
    const reqNum = 1045 + collectionRequests.length;
    const newReq: CollectionRequestItem = {
      id: `REQ-${reqNum}`,
      binId: bin.id,
      location_en: bin.name_en,
      location_ar: bin.name_ar,
      fillPct: bin.fill_pct,
      priority: bin.fill_pct >= 75 ? "high" : "normal",
      requestedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "pending",
    };
    setCollectionRequests((prev) => [newReq, ...prev]);
  }

  function handleAdvanceRequest(reqId: string) {
    const target = collectionRequests.find((r) => r.id === reqId);
    if (!target) return;
    const nextStatus = advanceCollectionStatus(target.status);

    setCollectionRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: nextStatus } : r))
    );

    if (nextStatus === "collected") {
      handleResetBinCapacity(target.binId);
    }
  }

  function handleLogMemberTransaction(memberCode: string, stream: WasteStream, kg: number) {
    const pts = Math.round(kg * (stream === "recyclable" ? 10 : stream === "organic" ? 7 : 3));
    const tx: RecyclingTransaction = {
      id: `TX-${Date.now().toString().slice(-4)}`,
      memberCode,
      stream,
      kg: Number(kg.toFixed(1)),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      points: pts,
    };
    setTransactions((prev) => [tx, ...prev]);
    if (currentUser && currentUser.memberCode === memberCode) {
      setEcoPoints((prev) => prev + pts);
      setEarnedPoints((prev) => prev + pts);
    }
  }

  function handleSimulateSurge() {
    setBins((prev) =>
      prev.map((b, idx) =>
        idx % 2 === 0
          ? {
              ...b,
              fill_pct: Math.min(96, b.fill_pct + 24),
              recyclable_fill_pct: Math.min(96, b.recyclable_fill_pct + 24),
              organic_fill_pct: Math.min(94, b.organic_fill_pct + 20),
              status: "almost_full",
              est_kg: b.est_kg + 18,
            }
          : b
      )
    );
  }

  function handleResetFleet() {
    setBins(INITIAL_FLEET_BINS);
  }

  function handleCollectBins(binIds: string[]) {
    if (binIds.length === 0) return;
    setBins((prev) =>
      prev.map((b) =>
        binIds.includes(b.id)
          ? {
              ...b,
              fill_pct: 12,
              recyclable_fill_pct: 12,
              organic_fill_pct: 8,
              general_fill_pct: 10,
              status: "active",
              est_kg: 9,
              last_collected_en: "Just now",
              last_collected_ar: "منذ قليل",
            }
          : b
      )
    );
  }

  const effectiveUser = currentUser ?? DEFAULT_DEMO_ACCOUNTS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] dark:bg-[#090D0B] text-[#0F1A14] dark:text-[#ECF2EE]">
      <TopBar
        lang={lang}
        theme={theme}
        currentPage={currentPage}
        currentUser={currentUser}
        onNavigate={(p) => navigateTo(p)}
        onToggleLanguage={setLang}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {currentPage === "home" && (
          <HomePage lang={lang} currentUser={currentUser} onNavigate={navigateTo} />
        )}

        {currentPage === "journey" && (
          <WasteJourneyPage lang={lang} onNavigate={(p) => navigateTo(p)} />
        )}

        {currentPage === "smart-bin" && (
          <SmartBinPage
            lang={lang}
            bins={bins}
            selectedBinId={selectedBinId}
            onSelectBinId={setSelectedBinId}
            ecoPoints={ecoPoints}
            sortingLog={sortingLog}
            onSortCompleted={handleSortCompleted}
            onResetBinCapacity={handleResetBinCapacity}
            onNavigate={(p) => navigateTo(p)}
          />
        )}

        {currentPage === "expert-system" && <ExpertSystemPage lang={lang} />}

        {currentPage === "impact" && (
          <ImpactPage
            lang={lang}
            bins={bins}
            onSimulateSurge={handleSimulateSurge}
            onResetFleet={handleResetFleet}
            onCollectBins={handleCollectBins}
          />
        )}

        {currentPage === "about" && <AboutPage lang={lang} />}

        {currentPage === "contact" && <ContactPage lang={lang} />}

        {currentPage === "auth" && (
          <AuthPage
            lang={lang}
            initialRoleHint={authRoleHint}
            accounts={accounts}
            onRegisterSuccess={handleRegisterSuccess}
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        {currentPage === "dashboard" && (
          <>
            {dashboardRoleView === "customer" && (
              <CustomerDashboard
                lang={lang}
                user={effectiveUser}
                ecoPoints={ecoPoints}
                earnedPoints={earnedPoints}
                redeemedPoints={redeemedPoints}
                recyclableKg={recyclableKg}
                organicKg={organicKg}
                redemptions={redemptions}
                sortingLog={sortingLog}
                bins={bins}
                onRedeemOffer={handleRedeemOffer}
                onInspectBin={setInspectedBin}
                onSwitchDashboardRole={setDashboardRoleView}
                onNavigate={(p) => navigateTo(p)}
                onLogout={handleLogout}
              />
            )}

            {dashboardRoleView === "host" && (
              <HostDashboard
                lang={lang}
                user={effectiveUser}
                bins={bins}
                collectionRequests={collectionRequests}
                onRequestPickup={handleRequestPickup}
                onInspectBin={setInspectedBin}
                onSwitchDashboardRole={setDashboardRoleView}
                onLogout={handleLogout}
              />
            )}

            {dashboardRoleView === "collector" && (
              <CollectorDashboard
                lang={lang}
                user={effectiveUser}
                bins={bins}
                collectionRequests={collectionRequests}
                transactions={transactions}
                onLogMemberTransaction={handleLogMemberTransaction}
                onAdvanceRequest={handleAdvanceRequest}
                onInspectBin={setInspectedBin}
                onSwitchDashboardRole={setDashboardRoleView}
                onLogout={handleLogout}
              />
            )}
          </>
        )}
      </main>

      <Footer lang={lang} onNavigate={(p) => navigateTo(p)} />

      <BinDetailsModal
        lang={lang}
        bin={inspectedBin}
        onClose={() => setInspectedBin(null)}
        onRequestPickup={handleRequestPickup}
      />

      <FloatingChatbot
        lang={lang}
        currentPage={currentPage}
        activePortal={dashboardRoleView}
        ecoPoints={ecoPoints}
        recentSorting={sortingLog}
      />
    </div>
  );
}
