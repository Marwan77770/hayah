import { Recycle } from "lucide-react";
import type { Language, PageId } from "../types/hayah";
import { getCopy } from "../utils/i18n";

interface FooterProps {
  lang: Language;
  onNavigate: (page: PageId) => void;
}

export function Footer({ lang, onNavigate }: FooterProps) {
  const t = getCopy(lang);
  const links: Array<{ id: PageId; label: string }> = [
    { id: "home", label: t.nav.home },
    { id: "journey", label: t.nav.journey },
    { id: "smart-bin", label: t.nav.smartBin },
    { id: "expert-system", label: t.nav.expertSystem },
    { id: "impact", label: t.nav.impact },
    { id: "about", label: t.nav.about },
    { id: "contact", label: t.nav.contact },
    { id: "auth", label: t.nav.login },
  ];

  return (
    <footer className="border-t border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#090D0B] py-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-3 max-w-xl">
            <span className="w-9 h-9 rounded-full bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#052E1E] flex items-center justify-center shrink-0 mt-0.5">
              <Recycle className="w-5 h-5" />
            </span>
            <div>
              <div className="font-extrabold text-base text-[#0F1A14] dark:text-[#F1F5F3]">
                {t.brand} — {t.brandSub}
              </div>
              <p className="text-xs text-[#5B6D63] dark:text-[#8BA095] leading-relaxed mt-1">
                {t.footer.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2]">
            {links.map((lnk) => (
              <button
                key={lnk.id}
                type="button"
                onClick={() => onNavigate(lnk.id)}
                className="hover:text-[#059669] dark:hover:text-[#34D399] cursor-pointer"
              >
                {lnk.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-5 border-t border-[#E6ECE9] dark:border-[#1B2720] text-xs text-[#5B6D63] dark:text-[#8BA095]">
          {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}
