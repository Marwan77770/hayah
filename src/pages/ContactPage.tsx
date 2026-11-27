import { useState, type FormEvent } from "react";
import { Building2, CheckCircle2, Mail, MapPin, Send } from "lucide-react";
import type { Language } from "../types/hayah";
import { validatePartnerForm } from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface ContactPageProps {
  lang: Language;
}

export function ContactPage({ lang }: ContactPageProps) {
  const t = getCopy(lang);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [message, setMessage] = useState("");
  const [errorKey, setErrorKey] = useState<keyof typeof t.partner.errors | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const res = validatePartnerForm({ name, email, organization, message });
    if (!res.valid && res.errorKey) {
      setErrorKey(res.errorKey);
      return;
    }
    setErrorKey(null);
    setSubmitted(true);
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs sm:text-sm font-medium text-[#047857] dark:text-[#34D399] mb-2">
                {t.partner.kicker}
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-3">
                {t.partner.title}
              </h1>
              <p className="text-sm sm:text-base text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                {t.partner.subtitle}
              </p>
            </div>

            <div className="p-5 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4 text-xs sm:text-sm text-[#3F4E46] dark:text-[#A9BCB2]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                    {lang === "ar"
                      ? "جامعة مصر للعلوم والتكنولوجيا (MUST)"
                      : "Misr University for Science & Technology (MUST)"}
                  </div>
                  <div>
                    {lang === "ar"
                      ? "محور 26 يوليو، مدينة 6 أكتوبر، الجيزة"
                      : "Al-Motamayez District, 6th of October City, Giza"}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                <div>
                  {lang === "ar"
                    ? "نطاق التشغيل: الجامعات · المستشفيات · المولات · شركات النقل والتدوير"
                    : "Deployment Sectors: Universities · Teaching Hospitals · Malls · Collection Fleets"}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5" />
                <div className="font-mono">200039952@must.edu.eg · team@hayah.app</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815]">
            {submitted ? (
              <div
                data-testid="partner-success"
                className="p-6 rounded-xl border border-[#059669] bg-emerald-50/60 dark:bg-emerald-950/30 space-y-2"
              >
                <div className="flex items-center gap-2 text-base font-bold text-[#047857] dark:text-[#34D399]">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{t.partner.successTitle}</span>
                </div>
                <p className="text-sm text-[#3F4E46] dark:text-[#A9BCB2]">
                  {t.partner.successDesc}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="pt-name"
                      className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      {t.partner.name}
                    </label>
                    <input
                      id="pt-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="pt-email"
                      className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                    >
                      {t.partner.email}
                    </label>
                    <input
                      id="pt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pt-org"
                    className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    {t.partner.org}
                  </label>
                  <input
                    id="pt-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pt-msg"
                    className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    {t.partner.message}
                  </label>
                  <textarea
                    id="pt-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                  />
                </div>

                {errorKey && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800"
                  >
                    {t.partner.errors[errorKey]}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] text-sm font-bold cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.partner.submit}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
