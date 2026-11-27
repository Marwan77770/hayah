import { useState } from "react";
import { Bot, MessageSquare, RotateCcw, Send, User, X } from "lucide-react";
import type { ChatMessage, Language, PageId, PortalRole, SortingLogEntry } from "../types/hayah";
import { getCopy } from "../utils/i18n";

interface FloatingChatbotProps {
  lang: Language;
  currentPage: PageId;
  activePortal: PortalRole;
  ecoPoints: number;
  recentSorting: SortingLogEntry[];
}

export function FloatingChatbot({
  lang,
  currentPage,
  activePortal,
  ecoPoints,
  recentSorting,
}: FloatingChatbotProps) {
  const t = getCopy(lang);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    setErrorMsg(null);

    try {
      const contextStr = `Page: ${currentPage}, Role: ${activePortal}, Eco-Points: ${ecoPoints}, Recent: ${recentSorting
        .slice(0, 3)
        .map((s) => `${s.itemNameEn}->${s.ruleId}`)
        .join(", ")}`;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          message: trimmed,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          context: contextStr,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chatbot failed");

      const replyText =
        typeof data.reply === "string" && data.reply.trim()
          ? data.reply
          : lang === "ar"
          ? "تم استلام سؤالك، ولكن لم يرد محتوى من المساعد."
          : "Received your request, but no text was returned.";

      const modelMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "model",
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === "ar"
          ? "تعذر الاتصال بمساعد HAYAH حاليًا."
          : "Error contacting HAYAH assistant"
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 end-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label={t.chat.title}
          className="w-[calc(100vw-2.5rem)] sm:w-[400px] rounded-xl border border-[#CBD5CF] dark:border-[#24332B] bg-white dark:bg-[#111815] shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#072B20] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#10B981] text-[#052E1E] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">{t.chat.title}</div>
                <div className="text-[11px] text-emerald-200 leading-tight">{t.chat.kicker}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setErrorMsg(null);
                  }}
                  title={t.chat.clearBtn}
                  className="p-1.5 rounded-lg text-emerald-100 hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.dashboards.close}
                className="p-1.5 rounded-lg text-emerald-100 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="p-3.5 space-y-3 h-[320px] overflow-y-auto bg-[#F8FAF9] dark:bg-[#0D1310]">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="text-xs text-[#3F4E46] dark:text-[#A9BCB2] leading-relaxed">
                  {t.chat.subtitle}
                </p>
                <div className="space-y-2">
                  {t.chat.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="w-full text-start p-2.5 rounded-lg border border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] text-xs font-medium text-[#0F1A14] dark:text-[#ECF2EE] hover:border-[#059669] cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div key={msg.id} className={`flex gap-2 ${isUser ? "flex-row-reverse" : ""}`}>
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        isUser
                          ? "bg-[#059669] text-white"
                          : "bg-[#E9EFEC] dark:bg-[#192620] text-[#047857] dark:text-[#34D399]"
                      }`}
                    >
                      {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                    </div>
                    <div
                      className={`max-w-[85%] px-3 py-2 rounded-lg text-xs leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? "bg-[#059669] text-white"
                          : "bg-white dark:bg-[#141E19] border border-[#DCE3DF] dark:border-[#1E2B24] text-[#0F1A14] dark:text-[#ECF2EE]"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="text-xs text-[#047857] dark:text-[#34D399] font-medium px-2">
                {t.chat.sending}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 rounded-lg text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800"
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-[#DCE3DF] dark:border-[#1E2B24] bg-white dark:bg-[#111815] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              aria-label={t.chat.placeholder}
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#CBD5CF] dark:border-[#27382F] bg-[#F8FAF9] dark:bg-[#0B110E] text-[#0F1A14] dark:text-[#ECF2EE]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label={t.chat.sendBtn}
              className="p-2 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] text-white dark:text-[#052E1E] disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        data-testid="floating-chatbot-toggle"
        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#052E1E] text-xs font-bold shadow-lg cursor-pointer"
      >
        <MessageSquare className="w-4 h-4" />
        <span>{t.chat.openBtn}</span>
      </button>
    </div>
  );
}
