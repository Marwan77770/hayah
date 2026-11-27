import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, Truck, User } from "lucide-react";
import type { Language, PortalRole, UserAccount } from "../types/hayah";
import {
  DEFAULT_DEMO_ACCOUNTS,
  generateMemberQrCode,
  validateAuthForm,
} from "../utils/hayahLogic";
import { getCopy } from "../utils/i18n";

interface AuthPageProps {
  lang: Language;
  initialRoleHint: PortalRole | null;
  accounts: UserAccount[];
  onRegisterSuccess: (account: UserAccount) => void;
  onLoginSuccess: (account: UserAccount) => void;
}

export function AuthPage({
  lang,
  initialRoleHint,
  accounts,
  onRegisterSuccess,
  onLoginSuccess,
}: AuthPageProps) {
  const t = getCopy(lang);
  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  const [selectedRole, setSelectedRole] = useState<PortalRole | null>(initialRoleHint);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedRole) return;
    const validation = validateAuthForm({
      mode: authMode,
      fullName,
      email,
      password,
      phone,
      city,
    });
    if (!validation.valid && validation.errorKey) {
      setErrorMsg(t.auth.errors[validation.errorKey]);
      return;
    }
    setErrorMsg(null);

    if (authMode === "register") {
      const normalizedEmail = email.trim().toLowerCase();
      const newAcc: UserAccount = {
        id: `acc-${Date.now()}`,
        memberCode: generateMemberQrCode(`${selectedRole}-${normalizedEmail}`, selectedRole),
        role: selectedRole,
        fullName: fullName.trim(),
        organization:
          organization.trim() ||
          (selectedRole === "customer"
            ? "MUST University"
            : fullName.trim()),
        email: normalizedEmail,
        phone: phone.trim(),
        city: city.trim(),
        memberSince: new Date().toLocaleDateString("en-US"),
      };
      onRegisterSuccess(newAcc);
      return;
    }

    const found = accounts.find(
      (acc) =>
        acc.email.toLowerCase() === email.trim().toLowerCase() &&
        acc.role === selectedRole
    );
    if (!found) {
      setErrorMsg(t.auth.errors.notFound);
      return;
    }
    onLoginSuccess(found);
  }

  return (
    <section className="py-12 sm:py-16 min-h-[75vh] bg-[#F8FAF9] dark:bg-[#0B110E]">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-8 space-y-10">
        {!selectedRole ? (
          /* Step 1: Choose Account Type */
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1A14] dark:text-[#F1F5F3] mb-2">
                {t.auth.chooserTitle}
              </h1>
              <p className="text-sm text-[#5B6D63] dark:text-[#8BA095]">
                {t.auth.chooserSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(["customer", "host", "collector"] as const).map((role) => {
                const info = t.auth.roles[role];
                const Icon = role === "customer" ? User : role === "host" ? Building2 : Truck;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setSelectedRole(role);
                      setErrorMsg(null);
                    }}
                    data-testid={`choose-role-${role}`}
                    className="text-start p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] hover:border-[#059669] hover:shadow-md transition-all flex flex-col justify-between gap-6 cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#059669] dark:text-[#34D399] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h2 className="text-lg font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
                        {info.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                        {info.desc}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#059669] dark:text-[#34D399]">
                      <span>{t.auth.continueBtn}</span>
                      <ArrowIcon className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Step 2: Register / Log in Card */
          <div className="max-w-lg mx-auto space-y-6">
            <div className="p-6 sm:p-8 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] shadow-sm space-y-5">
              {/* Role Banner */}
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#E6F4EE] dark:bg-[#112A20] text-[#047857] dark:text-[#34D399]">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{t.auth.roles[selectedRole].badge}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole(null);
                    setErrorMsg(null);
                  }}
                  className="text-xs font-semibold underline cursor-pointer"
                >
                  {t.auth.changeRole}
                </button>
              </div>

              {/* Register | Log in Tabs */}
              <div
                role="tablist"
                aria-label="Authentication Mode"
                className="grid grid-cols-2 p-1 rounded-lg border border-[#DCE3DF] dark:border-[#1E2B24] bg-[#F8FAF9] dark:bg-[#0B110E]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === "register"}
                  onClick={() => {
                    setAuthMode("register");
                    setErrorMsg(null);
                  }}
                  className={`py-2 rounded-md text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    authMode === "register"
                      ? "bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                      : "text-[#3F4E46] dark:text-[#A9BCB2]"
                  }`}
                >
                  {t.auth.registerTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === "login"}
                  onClick={() => {
                    setAuthMode("login");
                    setErrorMsg(null);
                  }}
                  className={`py-2 rounded-md text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    authMode === "login"
                      ? "bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#052E1E]"
                      : "text-[#3F4E46] dark:text-[#A9BCB2]"
                  }`}
                >
                  {t.auth.loginTab}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {authMode === "register" && (
                  <>
                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                      >
                        {t.auth.fullName}
                      </label>
                      <input
                        id="auth-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={lang === "ar" ? "مثال: مروان أحمد" : "e.g. Marawan Ahmed"}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                      />
                    </div>

                    {selectedRole !== "customer" && (
                      <div>
                        <label
                          htmlFor="auth-org"
                          className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                        >
                          {t.auth.organization}
                        </label>
                        <input
                          id="auth-org"
                          type="text"
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          placeholder={
                            lang === "ar"
                              ? "جامعة MUST أو اسم الشركة"
                              : "MUST University or Company Name"
                          }
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                        />
                      </div>
                    )}
                  </>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    {t.auth.email}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="demo@hayah.app"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                  >
                    {t.auth.password}
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                  />
                </div>

                {authMode === "register" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="auth-phone"
                        className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                      >
                        {t.auth.phone}
                      </label>
                      <input
                        id="auth-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01000000000"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="auth-city"
                        className="block text-xs font-medium text-[#3F4E46] dark:text-[#A9BCB2] mb-1"
                      >
                        {t.auth.city}
                      </label>
                      <input
                        id="auth-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder={lang === "ar" ? "6 أكتوبر" : "6th of October"}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  data-testid="auth-submit-btn"
                  className="w-full py-3 px-4 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{authMode === "register" ? t.auth.createBtn : t.auth.loginBtn}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Instant Demo Accounts for Judges / Quick Tour */}
        <div className="max-w-3xl mx-auto p-5 sm:p-6 rounded-xl border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#0F1A14] dark:text-[#F1F5F3]">
              {t.auth.demoTitle}
            </h3>
            <p className="text-xs text-[#5B6D63] dark:text-[#8BA095] mt-0.5">{t.auth.demoSub}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {DEFAULT_DEMO_ACCOUNTS.map((demoAcc) => (
              <button
                key={demoAcc.id}
                type="button"
                onClick={() => onLoginSuccess(demoAcc)}
                data-testid={`demo-login-${demoAcc.role}`}
                className="p-3 rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] hover:border-[#059669] text-start cursor-pointer"
              >
                <div className="text-xs font-bold text-[#047857] dark:text-[#34D399]">
                  {t.utility.roles[demoAcc.role]}
                </div>
                <div className="text-xs font-semibold text-[#0F1A14] dark:text-[#F1F5F3] truncate mt-0.5">
                  {demoAcc.fullName}
                </div>
                <div className="text-[11px] font-mono text-[#5B6D63] dark:text-[#8BA095] mt-0.5">
                  {demoAcc.memberCode}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
