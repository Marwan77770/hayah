import { useState } from "react";
import { LayoutDashboard, LogIn, LogOut, Menu, Moon, Recycle, Sun, X } from "lucide-react";
import type { Language, PageId, ThemeMode, UserAccount } from "../types/hayah";
import { getCopy } from "../utils/i18n";

interface TopBarProps {
  lang: Language;
  theme: ThemeMode;
  currentPage: PageId;
  currentUser: UserAccount | null;
  onNavigate: (page: PageId) => void;
  onToggleLanguage: (next: Language) => void;
  onToggleTheme: () => void;
  onLogout: () => void;
}

export function TopBar({
  lang,
  theme,
  currentPage,
  currentUser,
  onNavigate,
  onToggleLanguage,
  onToggleTheme,
  onLogout,
}: TopBarProps) {
  const t = getCopy(lang);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: PageId; label: string }> = [
    { id: "home", label: t.nav.home },
    { id: "journey", label: t.nav.journey },
    { id: "smart-bin", label: t.nav.smartBin },
    { id: "expert-system", label: t.nav.expertSystem },
    { id: "impact", label: t.nav.impact },
    { id: "about", label: t.nav.about },
    { id: "contact", label: t.nav.contact },
  ];

  const handleNav = (id: PageId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE3DF] dark:border-[#1E2B24] bg-white/95 dark:bg-[#0B110E]/95 backdrop-blur-md">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="flex items-center gap-2 text-start whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#052E1E] flex items-center justify-center shrink-0">
            <Recycle className="w-4 h-4" />
          </span>
          <span className="leading-tight">
            <span className="block font-extrabold text-base tracking-tight text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.brand}
            </span>
            <span className="hidden 2xl:block text-[10px] text-[#5B6D63] dark:text-[#8BA095]">
              {t.brandSub}
            </span>
          </span>
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label="Main Navigation"
          className="hidden xl:flex items-center gap-0.5"
        >
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#E6F4EE] dark:bg-[#112A20] text-[#047857] dark:text-[#34D399] font-semibold"
                    : "text-[#3F4E46] dark:text-[#A9BCB2] hover:bg-[#F1F5F3] dark:hover:bg-[#16201B] hover:text-[#0F1A14] dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Language Segmented Control */}
          <div
            role="group"
            aria-label="Language"
            className="hidden sm:inline-flex items-center p-0.5 rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#111815]"
          >
            <button
              type="button"
              onClick={() => onToggleLanguage("ar")}
              className={`px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                lang === "ar"
                  ? "bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                  : "text-[#3F4E46] dark:text-[#A9BCB2]"
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => onToggleLanguage("en")}
              className={`px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                lang === "en"
                  ? "bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                  : "text-[#3F4E46] dark:text-[#A9BCB2]"
              }`}
            >
              English
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? t.utility.themeLight : t.utility.themeDark}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#111815] text-[#0F1A14] dark:text-[#ECF2EE] hover:bg-[#E9EFEC] dark:hover:bg-[#1B2720] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#047857]" />
            )}
            <span className="hidden lg:inline">
              {theme === "dark" ? t.utility.themeLight : t.utility.themeDark}
            </span>
          </button>

          {/* Auth / Dashboard CTA */}
          {currentUser ? (
            <>
              <button
                type="button"
                onClick={() => handleNav("dashboard")}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  currentPage === "dashboard"
                    ? "bg-[#047857] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                    : "bg-[#059669] hover:bg-[#047857] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{t.nav.dashboard}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#CBD5CF] dark:border-[#27382F] text-[#3F4E46] dark:text-[#A9BCB2] hover:bg-[#F1F5F3] dark:hover:bg-[#16201B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.nav.logout}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleNav("auth")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#052E1E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.nav.login}</span>
            </button>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className="xl:hidden p-2 rounded-lg border border-[#CBD5CF] dark:border-[#27382F] text-[#0F1A14] dark:text-[#ECF2EE] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#0B110E] px-4 py-4 space-y-2">
          <div className="grid grid-cols-1 gap-1.5">
            {navItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                    active
                      ? "bg-[#E6F4EE] dark:bg-[#112A20] text-[#047857] dark:text-[#34D399] font-semibold"
                      : "text-[#3F4E46] dark:text-[#A9BCB2] hover:bg-[#F1F5F3] dark:hover:bg-[#16201B]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[#E6ECE9] dark:border-[#1B2720] flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg border border-[#CBD5CF] dark:border-[#27382F]">
              <button
                type="button"
                onClick={() => onToggleLanguage("ar")}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  lang === "ar" ? "bg-[#059669] text-white" : "text-[#3F4E46] dark:text-[#A9BCB2]"
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage("en")}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  lang === "en" ? "bg-[#059669] text-white" : "text-[#3F4E46] dark:text-[#A9BCB2]"
                }`}
              >
                English
              </button>
            </div>
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#CBD5CF] dark:border-[#27382F] text-[#3F4E46] dark:text-[#A9BCB2] cursor-pointer"
              >
                {t.nav.logout}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
