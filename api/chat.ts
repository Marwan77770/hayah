import { GoogleGenAI } from "@google/genai";

type Msg = { role?: string; text?: string };

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") return null;
  return new GoogleGenAI({ apiKey });
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const ai = getClient();
  if (!ai) {
    res.status(503).json({
      error:
        "GEMINI_API_KEY is not configured. Add it in Vercel > Project Settings > Environment Variables, then redeploy.",
    });
    return;
  }

  try {
    let body = req.body ?? {};
    if (typeof body === "string") {
      try { body = JSON.parse(body); } catch { body = {}; }
    }

    let message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
    let rawHistory: Msg[] = Array.isArray(body.history) ? body.history : [];

    if (!message && Array.isArray(body.messages) && body.messages.length > 0) {
      const cleaned = body.messages.filter(
        (m: Msg) => typeof m?.text === "string" && m.text.trim().length > 0
      );
      const last = cleaned[cleaned.length - 1];
      if (last) {
        message = String(last.text).trim().slice(0, 2000);
        rawHistory = cleaned.slice(0, -1);
      }
    }

    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    const lang = body.lang === "en" ? "en" : "ar";
    const history = rawHistory.slice(-8).map((item: Msg) => ({
      role: item.role === "model" ? "model" : "user",
      parts: [{ text: String(item.text ?? "").slice(0, 1500) }],
    }));

    const contextSummary =
      typeof body.context === "string"
        ? body.context.slice(0, 800)
        : body.context && typeof body.context === "object"
        ? JSON.stringify(body.context).slice(0, 800)
        : "";

    const systemInstruction = `You are the official HAYAH AI Assistant ("حياة") created for Misr University for Science and Technology (MUST) — University Waste Management Competition (Innovators Support Fund, "نُعيد - نُبدع - نبني").
Team HAYAH (MUST IT & Pharmacy): Marawan Ahmed Fathy (Leader, IT-AI), Mirnan Mamdouh (Pharmacy), Youssef Mohamed (IT), Aya Fawzy (IT), Donia Karam (IT), supervised by Dr. Amr Ibrahim & Coordinator Ahmed Zainelabdeen Abdelaziz.

Complete HAYAH Architecture:
1. 10-Class AI Vision Model -> 3 Automated Smart Bin Streams:
   - Recyclable Waste: Paper, Plastic, Glass, Metal.
   - Food Waste: Biological Waste.
   - General Waste: Cardboard, Trash, Batteries (isolated safety sleeve), Shoes, Clothes.
   - Specialized Pharmacy Merge (MUST Pharmacy): Dedicated recovery of pharmaceutical glass vials & outer paper cartons.
2. Hardware & Engineering Track: Modular 3-chute mechanical design, lid actuator mechanism, RGB camera, ultrasonic fill sensors, load/weight cell, chamber temperature sensor, Raspberry Pi main controller, Interactive Display ("The User Doesn't Need to Know, HAYAH Knows"), QR pairing.
3. Python 3.11 Intelligence:
   - Forward-Chaining Production Rule Expert System (salience-ordered rules R-PHM-01..R-GEN-02 and OP-URG-01..OP-RTE-01) for contamination prevention & predictive dispatch.
   - Nearest-Neighbor + 2-Opt TSP Fleet Route Optimizer skipping under-filled bins to reduce mileage, fuel, and CO2.
   - Circular Impact Simulator & Green Business Model (Waste Management as a Service B2B/G2B, Partner-Funded Rewards, Green Impact ESG Reports, Egypt Vision 2030 & UN SDGs 9, 11, 12, 13).
4. Three User Portals: Customer (scan/sort, QR wallet, campus leaderboard, rewards), Host Organization (MUST campus/hospital/mall IoT monitor, ESG green reports, corporate ad sponsors), Collection Company (live pickup queue, Python 2-Opt route dispatch, recycling partner handoff).

Response rules:
- Match the user's language (Arabic if writing in Arabic, English if writing in English; current UI language is ${lang === "ar" ? "Arabic" : "English"}).
- Be crisp, practical, and competition-ready.
${contextSummary ? `\nLive Session Context:\n${contextSummary}` : ""}`;

    let lastError: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: MODEL,
          contents: [...history, { role: "user", parts: [{ text: message }] }],
          config: { systemInstruction },
        });
        res.status(200).json({ reply: response.text ?? "" });
        return;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const transient = msg.includes("503") || msg.includes("UNAVAILABLE");
        if (!transient || attempt === 2) throw err;
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      }
    }
    throw lastError;
  } catch (error) {
    const rawMsg = error instanceof Error ? error.message : "AI service error";
    let cleanMsg = rawMsg;
    try {
      const parsed = JSON.parse(rawMsg);
      if (parsed?.error?.message) cleanMsg = String(parsed.error.message);
    } catch {
      /* not JSON */
    }
    const status = rawMsg.includes("429") ? 429
      : rawMsg.includes("403") ? 403
      : rawMsg.includes("503") || rawMsg.includes("UNAVAILABLE") ? 503
      : 500;
    res.status(status).json({ error: cleanMsg });
  }
}
