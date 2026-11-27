import "dotenv/config";
import express from "express";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_PY_COMMANDS = new Set(["waste", "fleet", "rules", "route", "impact"]);
const PYTHON_CLI_PATH = path.resolve(process.cwd(), "python_engine", "cli.py");
const PYTHON_EXPERT_PATH = path.resolve(process.cwd(), "python_engine", "expert_system.py");

function runPythonEngine(command: string, payload: unknown): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_PY_COMMANDS.has(command)) {
      reject(new Error("Unsupported Python command"));
      return;
    }

    const child = spawn("python3", [PYTHON_CLI_PATH, command], {
      cwd: process.cwd(),
      shell: false,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Python inference timed out"));
    }, 6000);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf-8");
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf-8");
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(stderr || `Python process exited with code ${code}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error("Invalid JSON output from Python engine"));
      }
    });

    child.stdin.write(JSON.stringify(payload ?? {}));
    child.stdin.end();
  });
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", pythonEngine: "ready" });
  });

  app.get("/api/python/rules", async (_req, res) => {
    try {
      const catalog = (await runPythonEngine("rules", {})) as Record<string, unknown>;
      const sourcePreview = fs.existsSync(PYTHON_EXPERT_PATH)
        ? fs.readFileSync(PYTHON_EXPERT_PATH, "utf-8").slice(0, 6500)
        : "";
      res.json({ ...catalog, source_preview: sourcePreview });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : "Failed to load Python rules",
      });
    }
  });

  app.post("/api/python/expert-waste", async (req, res) => {
    try {
      const body = req.body ?? {};
      const validMaterials = new Set([
        "plastic",
        "paper",
        "glass",
        "metal",
        "biological",
        "cardboard",
        "trash",
        "battery",
        "shoes",
        "clothes",
        "pharma_vial",
      ]);

      const material = typeof body.material === "string" && validMaterials.has(body.material)
        ? body.material
        : "plastic";

      const sanitized = {
        material,
        contamination_pct: Math.min(100, Math.max(0, Number(body.contamination_pct ?? 10))),
        moisture_pct: Math.min(100, Math.max(0, Number(body.moisture_pct ?? 15))),
        weight_grams: Math.min(20000, Math.max(5, Number(body.weight_grams ?? 45))),
        has_liquid_residue: Boolean(body.has_liquid_residue),
        compost_facility_nearby: body.compost_facility_nearby !== false,
        battery_detected: Boolean(body.battery_detected),
        pharma_mode: Boolean(body.pharma_mode),
      };

      const result = await runPythonEngine("waste", sanitized);
      res.json(result);
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : "Waste expert evaluation failed",
      });
    }
  });

  app.post("/api/python/expert-fleet", async (req, res) => {
    try {
      const body = req.body ?? {};
      const validZones = new Set(["campus", "mall", "hospital", "residential"]);
      const sanitized = {
        recyclable_fill_pct: Math.min(100, Math.max(0, Number(body.recyclable_fill_pct ?? 45))),
        organic_fill_pct: Math.min(100, Math.max(0, Number(body.organic_fill_pct ?? 70))),
        general_fill_pct: Math.min(100, Math.max(0, Number(body.general_fill_pct ?? 30))),
        organic_temp_c: Math.min(60, Math.max(5, Number(body.organic_temp_c ?? 35))),
        hours_since_pickup: Math.min(240, Math.max(0, Number(body.hours_since_pickup ?? 26))),
        battery_pct: Math.min(100, Math.max(0, Number(body.battery_pct ?? 82))),
        solar_charging: body.solar_charging !== false,
        sensor_drift_mm: Math.min(100, Math.max(0, Number(body.sensor_drift_mm ?? 4))),
        zone_type: typeof body.zone_type === "string" && validZones.has(body.zone_type)
          ? body.zone_type
          : "campus",
      };

      const result = await runPythonEngine("fleet", sanitized);
      res.json(result);
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : "Fleet expert evaluation failed",
      });
    }
  });

  app.post("/api/python/optimize-route", async (req, res) => {
    try {
      const body = req.body ?? {};
      const rawBins = Array.isArray(body.bins) ? body.bins.slice(0, 30) : [];
      const sanitizedBins = rawBins.map((b: Record<string, unknown>, idx: number) => ({
        id: String(b.id ?? `BIN-${idx + 1}`).slice(0, 24),
        name_en: String(b.name_en ?? `Node ${idx + 1}`).slice(0, 60),
        name_ar: String(b.name_ar ?? `نقطة ${idx + 1}`).slice(0, 60),
        x: Math.min(100, Math.max(0, Number(b.x ?? 50))),
        y: Math.min(100, Math.max(0, Number(b.y ?? 50))),
        fill_pct: Math.min(100, Math.max(0, Number(b.fill_pct ?? 50))),
        organic_fill_pct: Math.min(100, Math.max(0, Number(b.organic_fill_pct ?? 40))),
        organic_temp_c: Math.min(60, Math.max(5, Number(b.organic_temp_c ?? 24))),
        est_kg: Math.min(500, Math.max(1, Number(b.est_kg ?? 45))),
      }));

      const result = await runPythonEngine("route", {
        bins: sanitizedBins,
        threshold_pct: Math.min(95, Math.max(20, Number(body.threshold_pct ?? 55))),
        depot: {
          x: Number(body.depot?.x ?? 12),
          y: Number(body.depot?.y ?? 84),
        },
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : "Route optimization failed",
      });
    }
  });

  app.post("/api/python/impact", async (req, res) => {
    try {
      const body = req.body ?? {};
      const sanitized = {
        num_bins: Math.min(5000, Math.max(1, Number(body.num_bins ?? 25))),
        daily_kg_per_bin: Math.min(500, Math.max(5, Number(body.daily_kg_per_bin ?? 65))),
        diversion_rate_pct: Math.min(98, Math.max(10, Number(body.diversion_rate_pct ?? 78))),
        horizon_months: Math.min(36, Math.max(3, Number(body.horizon_months ?? 12))),
      };
      const result = await runPythonEngine("impact", sanitized);
      res.json(result);
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : "Impact simulation failed",
      });
    }
  });

  app.post("/api/chat", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured in Settings > Secrets. Please add a valid API key to enable the HAYAH AI Assistant.",
      });
      return;
    }

    try {
      const body = req.body ?? {};
      let message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
      let rawHistory: Array<{ role?: string; text?: string }> = Array.isArray(body.history)
        ? body.history
        : [];

      if (!message && Array.isArray(body.messages) && body.messages.length > 0) {
        const cleaned = body.messages.filter(
          (m: { role?: string; text?: string }) => typeof m?.text === "string" && m.text.trim().length > 0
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
      const history = rawHistory
        .slice(-8)
        .map((item: { role?: string; text?: string }) => ({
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
            model: process.env.GEMINI_MODEL || "gemini-flash-latest",
            contents: [...history, { role: "user", parts: [{ text: message }] }],
            config: {
              systemInstruction,
            },
          });

          res.json({
            reply: response.text ?? "",
          });
          return;
        } catch (err) {
          lastError = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isTransient = msg.includes("503") || msg.includes("UNAVAILABLE");
          if (!isTransient || attempt === 2) {
            throw err;
          }
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        }
      }
      throw lastError;
    } catch (error) {
      const rawMsg = error instanceof Error ? error.message : "AI service error";
      let cleanMsg = rawMsg;
      try {
        const parsed = JSON.parse(rawMsg);
        if (parsed?.error?.message) {
          cleanMsg = String(parsed.error.message);
        }
      } catch {
        // rawMsg is not JSON
      }
      const status = rawMsg.includes("429")
        ? 429
        : rawMsg.includes("403")
        ? 403
        : rawMsg.includes("503") || rawMsg.includes("UNAVAILABLE")
        ? 503
        : 500;
      res.status(status).json({ error: cleanMsg });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HAYAH server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start HAYAH server:", err);
  process.exit(1);
});
