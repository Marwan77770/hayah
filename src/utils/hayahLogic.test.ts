import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import {
  advanceCollectionStatus,
  applyCapacityBump,
  buildTransactionsCsv,
  computeUserTier,
  filterRewardsByCategory,
  generateMemberQrCode,
  getStreamMetadata,
  inferMaterialFromFilename,
  INITIAL_FLEET_BINS,
  INITIAL_RECYCLING_TRANSACTIONS,
  REWARD_OFFERS,
  validateAuthForm,
  validatePartnerForm,
  WASTE_PRESETS,
} from "./hayahLogic";

test("computeUserTier advances smoothly through levels (150/600/1500)", () => {
  assert.equal(computeUserTier(0).level, 1);
  assert.equal(computeUserTier(150).level, 2);
  assert.equal(computeUserTier(1250).level, 3);
  assert.equal(computeUserTier(1600).level, 4);
});

test("WASTE_PRESETS covers all 10 trained proposal classes plus Pharma merge", () => {
  const materials = new Set(WASTE_PRESETS.map((p) => p.material));
  for (const required of [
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
  ]) {
    assert.ok(materials.has(required as never), `Missing class: ${required}`);
  }
});

test("generateMemberQrCode produces deterministic prefixed QR codes per role", () => {
  const c1 = generateMemberQrCode("student@must.edu.eg", "customer");
  const c2 = generateMemberQrCode("student@must.edu.eg", "customer");
  assert.equal(c1, c2);
  assert.match(c1, /^HYH-\d{6}$/);
  assert.match(generateMemberQrCode("must@must.edu.eg", "host"), /^HST-\d{6}$/);
  assert.match(generateMemberQrCode("fleet@hayah.app", "collector"), /^COL-\d{6}$/);
});

test("validateAuthForm validates login and register modes properly", () => {
  assert.equal(
    validateAuthForm({
      mode: "register",
      fullName: "",
      email: "user@must.edu.eg",
      password: "secret123",
      phone: "01001234567",
      city: "Giza",
    }).errorKey,
    "fullName"
  );
  assert.equal(
    validateAuthForm({
      mode: "register",
      fullName: "Marawan Ahmed",
      email: "bad-email",
      password: "secret123",
      phone: "01001234567",
      city: "Giza",
    }).errorKey,
    "email"
  );
  assert.equal(
    validateAuthForm({
      mode: "login",
      fullName: "",
      email: "user@must.edu.eg",
      password: "123",
      phone: "",
      city: "",
    }).errorKey,
    "password"
  );
  assert.equal(
    validateAuthForm({
      mode: "register",
      fullName: "Marawan Ahmed",
      email: "marawan@must.edu.eg",
      password: "password123",
      phone: "01001234567",
      city: "6th of October",
    }).valid,
    true
  );
});

test("filterRewardsByCategory filters offers cleanly", () => {
  const all = filterRewardsByCategory(REWARD_OFFERS, "all");
  assert.equal(all.length, REWARD_OFFERS.length);
  const food = filterRewardsByCategory(REWARD_OFFERS, "food");
  assert.ok(food.length >= 2);
  assert.ok(food.every((o) => o.category === "food"));
});

test("advanceCollectionStatus progresses pending -> accepted -> in_transit -> collected", () => {
  assert.equal(advanceCollectionStatus("pending"), "accepted");
  assert.equal(advanceCollectionStatus("accepted"), "in_transit");
  assert.equal(advanceCollectionStatus("in_transit"), "collected");
  assert.equal(advanceCollectionStatus("collected"), "collected");
});

test("buildTransactionsCsv builds valid CSV header and transaction rows", () => {
  const csv = buildTransactionsCsv(INITIAL_RECYCLING_TRANSACTIONS);
  const lines = csv.split("\n");
  assert.equal(lines[0], "TransactionID,MemberCode,Stream,WeightKg,Time,Points");
  assert.equal(lines.length, INITIAL_RECYCLING_TRANSACTIONS.length + 1);
  assert.ok(lines[1].includes("HYH-482913"));
});

test("inferMaterialFromFilename detects common uploaded sample categories", () => {
  assert.equal(inferMaterialFromFilename("pharma_vial_sample.jpg"), "pharma_vial");
  assert.equal(inferMaterialFromFilename("lithium_battery_02.png"), "battery");
  assert.equal(inferMaterialFromFilename("organic_food_apple.jpg"), "biological");
  assert.equal(inferMaterialFromFilename("aluminum_can.png"), "metal");
  assert.equal(inferMaterialFromFilename("water_bottle.jpg"), "plastic");
});

test("applyCapacityBump updates only the target compartment and caps at 100", () => {
  const start = { recyclable: 92, organic: 30, general: 15 };
  const bumpedRecyclable = applyCapacityBump(start, "recyclable", 400);
  assert.equal(bumpedRecyclable.recyclable, 100);
  assert.equal(bumpedRecyclable.organic, 30);

  const bumpedGeneral = applyCapacityBump(start, "general", 200);
  assert.ok(bumpedGeneral.general > start.general);
});

test("getStreamMetadata returns localized labels for both Arabic and English", () => {
  const arRec = getStreamMetadata("recyclable", "ar");
  const enOrg = getStreamMetadata("organic", "en");
  assert.ok(arRec.label.includes("التدوير"));
  assert.ok(enOrg.label.includes("Food Waste"));
});

test("validatePartnerForm rejects invalid emails and short messages", () => {
  assert.equal(
    validatePartnerForm({ name: "Marawan", email: "bad-email", organization: "MUST", message: "Hello team" }).errorKey,
    "email"
  );
  assert.equal(
    validatePartnerForm({
      name: "Marawan Ahmed",
      email: "200039952@must.edu.eg",
      organization: "Misr University for Science and Technology",
      message: "Deploying 10 HAYAH smart bins across MUST campus.",
    }).valid,
    true
  );
});

test("Python Expert System routes Pharma vial via R-PHM-01 and Battery via R-BAT-01", () => {
  const cliPath = path.resolve(process.cwd(), "python_engine", "cli.py");
  const pharmaOut = JSON.parse(
    execFileSync("python3", [cliPath, "waste"], {
      input: JSON.stringify({ material: "pharma_vial", contamination_pct: 5, weight_grams: 95 }),
      encoding: "utf-8",
    })
  );
  assert.equal(pharmaOut.fired_rule_id, "R-PHM-01");
  assert.equal(pharmaOut.decision.stream, "recyclable");

  const batOut = JSON.parse(
    execFileSync("python3", [cliPath, "waste"], {
      input: JSON.stringify({ material: "battery", battery_detected: true, weight_grams: 145 }),
      encoding: "utf-8",
    })
  );
  assert.equal(batOut.fired_rule_id, "R-BAT-01");
  assert.equal(batOut.decision.stream, "general");
});

test("Python 2-Opt Route Optimizer skips low-fill MUST bins and reduces distance", () => {
  const cliPath = path.resolve(process.cwd(), "python_engine", "cli.py");
  const out = JSON.parse(
    execFileSync("python3", [cliPath, "route"], {
      input: JSON.stringify({
        bins: INITIAL_FLEET_BINS,
        threshold_pct: 55,
        depot: { x: 12, y: 84 },
      }),
      encoding: "utf-8",
    })
  );
  assert.ok(out.skipped_count >= 1);
  assert.ok(out.metrics.optimized_distance_km <= out.metrics.naive_distance_km);
});
