"""
HAYAH Python Expert System Engine (MUST Competition Edition)
------------------------------------------------------------
Formal Forward-Chaining Production Rule Engine aligned with the
HAYAH Proposal (10 AI Vision Classes + Pharmacy Specialized Stream):
- Recyclable Waste: Paper, Plastic, Glass, Metal
- Food Waste: Biological Waste
- General Waste: Cardboard, Trash, Batteries, Shoes, Clothes
- Specialized Merge: Pharma Packaging & Vials (MUST Pharmacy Collaboration)
"""

from __future__ import annotations
from dataclasses import dataclass, asdict
from typing import Any, Callable, Dict, List


@dataclass
class RuleTrace:
    rule_id: str
    salience: int
    domain: str
    title_en: str
    title_ar: str
    matched: bool
    condition_summary_en: str
    condition_summary_ar: str
    action_taken_en: str
    action_taken_ar: str


@dataclass
class ProductionRule:
    rule_id: str
    salience: int
    domain: str
    title_en: str
    title_ar: str
    condition_summary_en: str
    condition_summary_ar: str
    condition: Callable[[Dict[str, Any]], bool]
    effect: Callable[[Dict[str, Any]], Dict[str, Any]]
    action_taken_en: str
    action_taken_ar: str


def _build_waste_rules() -> List[ProductionRule]:
    return [
        ProductionRule(
            rule_id="R-PHM-01",
            salience=100,
            domain="pharma",
            title_en="Pharmacy Specialized Stream (MUST Pharma Merge)",
            title_ar="مسار المخلفات الدوائية المتخصص (تكامل كلية الصيدلة)",
            condition_summary_en="material == 'pharma_vial' OR (pharma_mode AND material in ('glass', 'paper'))",
            condition_summary_ar="عبوة دوائية أو تفعيل مسار كلية الصيدلة للزجاج/الورق",
            condition=lambda f: f.get("material") == "pharma_vial"
            or (bool(f.get("pharma_mode")) and f.get("material") in ("glass", "paper")),
            effect=lambda f: {
                "stream": "recyclable" if float(f.get("contamination_pct", 0)) <= 20 else "general",
                "compartment_actuator": "CHUTE_A_RECYCLE" if float(f.get("contamination_pct", 0)) <= 20 else "CHUTE_C_GENERAL",
                "confidence": 0.96,
                "points_awarded": 25 if float(f.get("contamination_pct", 0)) <= 20 else 8,
                "co2_saved_kg": round((f.get("weight_grams", 80) / 1000.0) * 1.35, 3),
                "economic_value_egp": round((f.get("weight_grams", 80) / 1000.0) * 18.0, 2),
                "pathway_en": "Specialized Pharma Glass & Carton Recovery (MUST Pharmacy Network)",
                "pathway_ar": "استرجاع زجاج وكرتون الأدوية عبر شبكة شركاء الصيدلة",
                "recommendation_en": "Clean pharmaceutical glass vials & outer paper cartons routed to specialized pharma recyclers.",
                "recommendation_ar": "توجيه العبوات الزجاجية والورقية الدوائية النظيفة لمسار الصيدلة المتخصص.",
            },
            action_taken_en="Applied MUST Pharmacy specialized stream rule",
            action_taken_ar="تطبيق قاعدة مسار الصيدلة المتخصص",
        ),
        ProductionRule(
            rule_id="R-BAT-01",
            salience=95,
            domain="general_battery",
            title_en="Battery Safety Isolation Inside General Bay",
            title_ar="عزل البطاريات داخل مسار المخلفات العامة الآمن",
            condition_summary_en="material == 'battery' OR battery_detected == True",
            condition_summary_ar="تصنيف المادة كبطارية أو رصد بطارية ليثيوم",
            condition=lambda f: f.get("material") == "battery" or bool(f.get("battery_detected")),
            effect=lambda f: {
                "stream": "general",
                "compartment_actuator": "CHUTE_C_GENERAL_SAFE",
                "confidence": 0.98,
                "points_awarded": 35,
                "co2_saved_kg": round(max(0.18, (f.get("weight_grams", 150) / 1000.0) * 3.1), 3),
                "economic_value_egp": round((f.get("weight_grams", 150) / 1000.0) * 42.0, 2),
                "pathway_en": "General Waste Bay -> Sealed Battery & E-Recovery Sub-Container",
                "pathway_ar": "مسار المخلفات العامة ← حاوية فرعية معزولة لتدوير البطاريات",
                "recommendation_en": "Per HAYAH proposal, batteries route to General Waste's isolated cell sleeve for specialized heavy-metal recovery.",
                "recommendation_ar": "وفق مقترح HAYAH، تُوجّه البطاريات للمسار العام المعزول لحماية التدوير والعضويات.",
            },
            action_taken_en="Routed battery to General Bay isolated safety sleeve (+35 pts)",
            action_taken_ar="توجيه البطارية لحجرة العزل داخل المسار العام (+35 نقطة)",
        ),
        ProductionRule(
            rule_id="R-REC-01",
            salience=88,
            domain="recyclable",
            title_en="Clean Plastic Polymer Recovery (PET / HDPE)",
            title_ar="استرجاع البلاستيك النظيف لإعادة التدوير",
            condition_summary_en="material == 'plastic' AND contamination_pct <= 35 AND not has_liquid_residue",
            condition_summary_ar="بلاستيك بنسبة تلوث ≤ 35% ودون بقايا سوائل",
            condition=lambda f: f.get("material") == "plastic"
            and float(f.get("contamination_pct", 0)) <= 35
            and not bool(f.get("has_liquid_residue", False)),
            effect=lambda f: {
                "stream": "recyclable",
                "compartment_actuator": "CHUTE_A_RECYCLE",
                "confidence": round(0.97 - float(f.get("contamination_pct", 0)) * 0.002, 3),
                "points_awarded": int(round(20 + (f.get("weight_grams", 35) / 25.0) * 4)),
                "co2_saved_kg": round((f.get("weight_grams", 35) / 1000.0) * 2.1, 3),
                "economic_value_egp": round((f.get("weight_grams", 35) / 1000.0) * 26.5, 2),
                "pathway_en": "Optical Flake Washing -> Recycled Polymer Pelletizing",
                "pathway_ar": "غسيل ضوئي للرقائق ← إعادة تصنيع حبيبات بلاستيك",
                "recommendation_en": "Clean plastic routed to Recyclable Waste chute at source.",
                "recommendation_ar": "بلاستيك نظيف مُوجّه مباشرة لمسار إعادة التدوير من المصدر.",
            },
            action_taken_en="Opened Chute A (Recyclable Waste) for polymer recovery",
            action_taken_ar="فتح بوابة المسار القابل لإعادة التدوير (البلاستيك)",
        ),
        ProductionRule(
            rule_id="R-REC-02",
            salience=86,
            domain="recyclable",
            title_en="Contaminated / Liquid Plastic Quality Guard",
            title_ar="حماية جودة الدفعة للبلاستيك المحتوي على سوائل",
            condition_summary_en="material == 'plastic' AND (has_liquid_residue OR contamination_pct > 35)",
            condition_summary_ar="بلاستيك به سوائل أو تلوث > 35%",
            condition=lambda f: f.get("material") == "plastic"
            and (bool(f.get("has_liquid_residue", False)) or float(f.get("contamination_pct", 0)) > 35),
            effect=lambda f: {
                "stream": "recyclable" if float(f.get("contamination_pct", 0)) <= 60 else "general",
                "compartment_actuator": "CHUTE_A_RECYCLE" if float(f.get("contamination_pct", 0)) <= 60 else "CHUTE_C_GENERAL",
                "confidence": 0.89,
                "points_awarded": 10 if float(f.get("contamination_pct", 0)) <= 60 else 4,
                "co2_saved_kg": round((f.get("weight_grams", 40) / 1000.0) * (1.2 if float(f.get("contamination_pct", 0)) <= 60 else 0.15), 3),
                "economic_value_egp": round((f.get("weight_grams", 40) / 1000.0) * (12.0 if float(f.get("contamination_pct", 0)) <= 60 else 1.2), 2),
                "pathway_en": "Pre-Wash Polymer Stream" if float(f.get("contamination_pct", 0)) <= 60 else "General Waste Fallback",
                "pathway_ar": "مسار الغسيل المسبق" if float(f.get("contamination_pct", 0)) <= 60 else "توجيه للمخلفات العامة لتجنب التلوث",
                "recommendation_en": "Empty liquid before scanning to earn full Eco-Points and keep recyclable batches clean.",
                "recommendation_ar": "أفرغ السوائل قبل الفرز للحصول على كامل النقاط ومنع تلوث بقية المواد.",
            },
            action_taken_en="Applied liquid/contamination check on plastic item",
            action_taken_ar="فحص السوائل والتلوث لحماية جودة دفعة التدوير",
        ),
        ProductionRule(
            rule_id="R-REC-03",
            salience=85,
            domain="recyclable",
            title_en="Metal Closed-Loop Recovery",
            title_ar="استرجاع المعادن (الألومنيوم والصلب)",
            condition_summary_en="material == 'metal' AND contamination_pct <= 50",
            condition_summary_ar="معدن بنسبة تلوث ≤ 50%",
            condition=lambda f: f.get("material") == "metal" and float(f.get("contamination_pct", 0)) <= 50,
            effect=lambda f: {
                "stream": "recyclable",
                "compartment_actuator": "CHUTE_A_RECYCLE",
                "confidence": 0.98,
                "points_awarded": int(round(28 + (f.get("weight_grams", 20) / 15.0) * 5)),
                "co2_saved_kg": round((f.get("weight_grams", 20) / 1000.0) * 9.1, 3),
                "economic_value_egp": round((f.get("weight_grams", 20) / 1000.0) * 75.0, 2),
                "pathway_en": "Eddy-Current Metal Recovery -> 95% Energy-Saving Remelt",
                "pathway_ar": "فصل المعادن ← إعادة صهر بتوفير 95% من الطاقة",
                "recommendation_en": "High-value recyclable metal directed to Chute A.",
                "recommendation_ar": "معدن عالي القيمة تم توجيهه لمسار إعادة التدوير.",
            },
            action_taken_en="Opened Chute A (Recyclable Waste) for high-value metal",
            action_taken_ar="فتح مسار إعادة التدوير للمعادن",
        ),
        ProductionRule(
            rule_id="R-REC-04",
            salience=83,
            domain="recyclable",
            title_en="Clean Paper Fiber Recovery",
            title_ar="استرجاع الورق النظيف للتدوير",
            condition_summary_en="material == 'paper' AND moisture_pct <= 25 AND contamination_pct <= 25",
            condition_summary_ar="ورق برطوبة ≤ 25% وتلوث ≤ 25%",
            condition=lambda f: f.get("material") == "paper"
            and float(f.get("moisture_pct", 0)) <= 25
            and float(f.get("contamination_pct", 0)) <= 25,
            effect=lambda f: {
                "stream": "recyclable",
                "compartment_actuator": "CHUTE_A_RECYCLE",
                "confidence": 0.95,
                "points_awarded": int(round(16 + (f.get("weight_grams", 80) / 50.0) * 3)),
                "co2_saved_kg": round((f.get("weight_grams", 80) / 1000.0) * 1.4, 3),
                "economic_value_egp": round((f.get("weight_grams", 80) / 1000.0) * 10.5, 2),
                "pathway_en": "Dry Paper Pulping -> Recycled Campus Paper",
                "pathway_ar": "تلبيد الورق الجاف ← إنتاج ورق معاد تدويره",
                "recommendation_en": "Dry paper accepted into Recyclable Waste stream.",
                "recommendation_ar": "ورق جاف مقبول في مسار إعادة التدوير.",
            },
            action_taken_en="Opened Chute A (Recyclable Waste) for dry paper",
            action_taken_ar="فتح مسار إعادة التدوير للورق الجاف",
        ),
        ProductionRule(
            rule_id="R-REC-05",
            salience=81,
            domain="recyclable",
            title_en="Glass Recovery Stream",
            title_ar="استرجاع الزجاج وإعادة صهره",
            condition_summary_en="material == 'glass' AND contamination_pct <= 45",
            condition_summary_ar="زجاج بنسبة تلوث ≤ 45%",
            condition=lambda f: f.get("material") == "glass" and float(f.get("contamination_pct", 0)) <= 45,
            effect=lambda f: {
                "stream": "recyclable",
                "compartment_actuator": "CHUTE_A_RECYCLE",
                "confidence": 0.96,
                "points_awarded": int(round(18 + (f.get("weight_grams", 220) / 100.0) * 2)),
                "co2_saved_kg": round((f.get("weight_grams", 220) / 1000.0) * 0.65, 3),
                "economic_value_egp": round((f.get("weight_grams", 220) / 1000.0) * 5.8, 2),
                "pathway_en": "Glass Cullet Sorting -> Infinite Remelting Loop",
                "pathway_ar": "فرز الزجاج ← إعادة صهر متكررة دون فقدان الجودة",
                "recommendation_en": "Glass bottle routed cleanly to Recyclable Waste.",
                "recommendation_ar": "تم توجيه الزجاج لمسار إعادة التدوير.",
            },
            action_taken_en="Opened Chute A (Recyclable Waste) for glass recovery",
            action_taken_ar="فتح مسار إعادة التدوير للزجاج",
        ),
        ProductionRule(
            rule_id="R-ORG-01",
            salience=76,
            domain="organic",
            title_en="Biological / Food Waste -> Compost & Biogas",
            title_ar="المخلفات الغذائية والبيولوجية ← سماد وغاز حيوي",
            condition_summary_en="material == 'biological' OR (material == 'paper' AND moisture_pct > 25)",
            condition_summary_ar="مخلفات طعام بيولوجية أو ورق مبلل/ملوث بالطعام",
            condition=lambda f: f.get("material") == "biological"
            or (f.get("material") == "paper" and float(f.get("moisture_pct", 0)) > 25),
            effect=lambda f: {
                "stream": "organic",
                "compartment_actuator": "CHUTE_B_FOOD",
                "confidence": 0.95,
                "points_awarded": int(round(15 + (f.get("weight_grams", 160) / 80.0) * 3)),
                "co2_saved_kg": round((f.get("weight_grams", 160) / 1000.0) * 1.05, 3),
                "economic_value_egp": round((f.get("weight_grams", 160) / 1000.0) * 5.6, 2),
                "pathway_en": "Biogas Digestion / Rapid Campus Composting",
                "pathway_ar": "التخمير العضوي وإنتاج السماد والغاز الحيوي",
                "recommendation_en": "Separated into Food Waste chamber to prevent contamination of dry recyclables.",
                "recommendation_ar": "يُفصل في مسار مخلفات الطعام لحماية نقاء المواد القابلة للتدوير.",
            },
            action_taken_en="Opened Chute B (Food Waste) for biological valorization",
            action_taken_ar="فتح مسار مخلفات الطعام والمواد البيولوجية",
        ),
        ProductionRule(
            rule_id="R-GEN-01",
            salience=60,
            domain="general",
            title_en="Cardboard, Shoes & Clothes Specialized Reuse / General Bay",
            title_ar="توجيه الكرتون والأحذية والملابس لمسار الفرز العام",
            condition_summary_en="material in ('cardboard', 'shoes', 'clothes')",
            condition_summary_ar="كرتون أو أحذية أو ملابس (وفق فئات المقترح)",
            condition=lambda f: f.get("material") in ("cardboard", "shoes", "clothes"),
            effect=lambda f: {
                "stream": "general",
                "compartment_actuator": "CHUTE_C_GENERAL",
                "confidence": 0.92,
                "points_awarded": 12 if float(f.get("contamination_pct", 0)) <= 30 else 6,
                "co2_saved_kg": round((f.get("weight_grams", 180) / 1000.0) * 0.75, 3),
                "economic_value_egp": round((f.get("weight_grams", 180) / 1000.0) * 6.0, 2),
                "pathway_en": "General Waste Bay -> Secondary Textile / Cardboard Recovery Partner",
                "pathway_ar": "مسار المخلفات العامة ← شركاء فرز المنسوجات والكرتون",
                "recommendation_en": "Classified per HAYAH 10-class model into General Waste bay for secondary partner sorting.",
                "recommendation_ar": "مصنف وفق نموذج الـ10 فئات إلى المسار العام تمهيدًا للتعامل المتخصص معه.",
            },
            action_taken_en="Opened Chute C (General Waste) per 10-class proposal taxonomy",
            action_taken_ar="فتح المسار العام وفق تصنيف المقترح ذي الـ 10 فئات",
        ),
        ProductionRule(
            rule_id="R-GEN-02",
            salience=20,
            domain="general",
            title_en="Residual Trash Containment",
            title_ar="احتواء المخلفات العامة غير القابلة للتدوير",
            condition_summary_en="material == 'trash' OR default fallback",
            condition_summary_ar="نفايات عامة أو حالة افتراضية",
            condition=lambda f: True,
            effect=lambda f: {
                "stream": "general",
                "compartment_actuator": "CHUTE_C_GENERAL",
                "confidence": 0.88,
                "points_awarded": 5,
                "co2_saved_kg": round((f.get("weight_grams", 70) / 1000.0) * 0.1, 3),
                "economic_value_egp": round((f.get("weight_grams", 70) / 1000.0) * 0.6, 2),
                "pathway_en": "Sanitary General Containment",
                "pathway_ar": "الاحتواء الصحي الآمن",
                "recommendation_en": "Isolated in General Waste chute so Recyclable and Food streams remain uncontaminated.",
                "recommendation_ar": "يُعزل في المسار العام لضمان بقاء مساري التدوير والطعام نظيفين.",
            },
            action_taken_en="Opened Chute C (General Waste) to preserve stream purity",
            action_taken_ar="فتح المسار العام للحفاظ على جودة الفرز",
        ),
    ]


def _build_fleet_rules() -> List[ProductionRule]:
    return [
        ProductionRule(
            rule_id="OP-URG-01",
            salience=100,
            domain="operations",
            title_en="Organic Thermal / Fermentation Risk Escalation",
            title_ar="تصعيد خطر التخمر الحراري لمخلفات الطعام",
            condition_summary_en="organic_fill_pct >= 65 AND organic_temp_c >= 34",
            condition_summary_ar="امتلاء مسار الطعام ≥ 65% وحرارة ≥ 34°م",
            condition=lambda f: float(f.get("organic_fill_pct", 0)) >= 65 and float(f.get("organic_temp_c", 24)) >= 34,
            effect=lambda f: {
                "urgency_level": "critical",
                "dispatch_window_hours": 2,
                "action_code": "IMMEDIATE_BIO_DISPATCH",
                "summary_en": "High food-waste fill + chamber heat (>34°C) triggers 2-hour dispatch to prevent odor.",
                "summary_ar": "امتلاء مسار الطعام مع حرارة >34°م يستدعي سحبًا فوريًا خلال ساعتين لمنع الروائح.",
            },
            action_taken_en="Escalated to Critical Priority (2h dispatch window)",
            action_taken_ar="تصعيد لأولوية حرجة (جدولة سحب خلال ساعتين)",
        ),
        ProductionRule(
            rule_id="OP-URG-02",
            salience=90,
            domain="operations",
            title_en="Compartment Overflow Threshold (>= 85%)",
            title_ar="تجاوز حد الامتلاء الحرج (≥ 85%)",
            condition_summary_en="max(recyclable_fill_pct, organic_fill_pct, general_fill_pct) >= 85",
            condition_summary_ar="وصول أي مسار داخل الصندوق إلى ≥ 85%",
            condition=lambda f: max(
                float(f.get("recyclable_fill_pct", 0)),
                float(f.get("organic_fill_pct", 0)),
                float(f.get("general_fill_pct", 0)),
            ) >= 85,
            effect=lambda f: {
                "urgency_level": "critical",
                "dispatch_window_hours": 4,
                "action_code": "URGENT_ROUTE_INSERTION",
                "summary_en": "Bin compartment reached >=85%. Node automatically flagged for Collection Company dispatch.",
                "summary_ar": "وصل أحد مسارات الصندوق إلى ≥85%؛ يتم إدراج الوحدة تلقائيًا لشركة الجمع.",
            },
            action_taken_en="Flagged Urgent Route Insertion (4h window)",
            action_taken_ar="تفعيل الإدراج العاجل بمسار شركة الجمع (خلال 4 ساعات)",
        ),
        ProductionRule(
            rule_id="OP-URG-03",
            salience=75,
            domain="operations",
            title_en="Hospital / Campus Peak SLA Priority",
            title_ar="أولوية المستشفيات والمباني الجامعية عالية الكثافة",
            condition_summary_en="zone_type in ('hospital', 'campus') AND hours_since_pickup >= 24 AND max_fill >= 60",
            condition_summary_ar="موقع مستشفى/جامعة ومضى ≥ 24 ساعة مع امتلاء ≥ 60%",
            condition=lambda f: f.get("zone_type") in ("hospital", "campus")
            and float(f.get("hours_since_pickup", 0)) >= 24
            and max(
                float(f.get("recyclable_fill_pct", 0)),
                float(f.get("organic_fill_pct", 0)),
                float(f.get("general_fill_pct", 0)),
            ) >= 60,
            effect=lambda f: {
                "urgency_level": "high",
                "dispatch_window_hours": 8,
                "action_code": "SLA_PRIORITY_PICKUP",
                "summary_en": "Campus/Hospital SLA threshold met. Queued for upcoming predictive fleet sweep.",
                "summary_ar": "استيفاء معيار الخدمة للجامعة أو المستشفى؛ مُجدول في جولة الجمع القادمة.",
            },
            action_taken_en="Assigned High SLA Priority (8h window)",
            action_taken_ar="تعيين أولوية خدمة عالية (خلال 8 ساعات)",
        ),
        ProductionRule(
            rule_id="OP-OPT-01",
            salience=40,
            domain="operations",
            title_en="Predictive Consolidation Window (60%-84%)",
            title_ar="نافذة التجميع التنبؤية المثلى (60%-84%)",
            condition_summary_en="max_fill between 60 and 84",
            condition_summary_ar="أعلى امتلاء بين 60% و 84%",
            condition=lambda f: 60 <= max(
                float(f.get("recyclable_fill_pct", 0)),
                float(f.get("organic_fill_pct", 0)),
                float(f.get("general_fill_pct", 0)),
            ) < 85,
            effect=lambda f: {
                "urgency_level": "moderate",
                "dispatch_window_hours": 18,
                "action_code": "BATCH_OPTIMIZED_PICKUP",
                "summary_en": "Optimal consolidation band; paired with nearby bins via Python 2-Opt.",
                "summary_ar": "نطاق تجميع مثالي؛ يُضم مع الصناديق القريبة في مسار بايثون المُحسّن.",
            },
            action_taken_en="Queued for Python 2-Opt batch route (18h window)",
            action_taken_ar="إدراج في دفعة المسار المُحسّن (خلال 18 ساعة)",
        ),
        ProductionRule(
            rule_id="OP-RTE-01",
            salience=10,
            domain="operations",
            title_en="Skip-Stop Fuel Conservation Mode (< 60%)",
            title_ar="وضع توفير الوقود وتجنب المرور غير الضروري (< 60%)",
            condition_summary_en="All compartments < 60% fill",
            condition_summary_ar="جميع المسارات أقل من 60% امتلاء",
            condition=lambda f: True,
            effect=lambda f: {
                "urgency_level": "nominal",
                "dispatch_window_hours": 48,
                "action_code": "DEFER_SKIP_STOP",
                "summary_en": "Ample capacity available. Avoid unnecessary truck visit to save fuel & labor.",
                "summary_ar": "السعة كافية؛ تأجيل زيارة الشاحنة لتقليل العمالة وتوفير الوقود.",
            },
            action_taken_en="Deferred pickup to eliminate unnecessary trips",
            action_taken_ar="تأجيل السحب لتجنب الجولات غير الضرورية",
        ),
    ]


def evaluate_waste_item(facts: Dict[str, Any]) -> Dict[str, Any]:
    rules = sorted(_build_waste_rules(), key=lambda r: r.salience, reverse=True)
    trace: List[Dict[str, Any]] = []
    selected_result: Dict[str, Any] | None = None
    fired_rule_id = ""

    for rule in rules:
        matched = rule.condition(facts)
        trace.append(asdict(RuleTrace(
            rule_id=rule.rule_id,
            salience=rule.salience,
            domain=rule.domain,
            title_en=rule.title_en,
            title_ar=rule.title_ar,
            matched=matched,
            condition_summary_en=rule.condition_summary_en,
            condition_summary_ar=rule.condition_summary_ar,
            action_taken_en=rule.action_taken_en if matched else "Condition not met — skipped",
            action_taken_ar=rule.action_taken_ar if matched else "لم يتحقق الشرط — تم التجاوز",
        )))
        if matched and selected_result is None:
            selected_result = rule.effect(facts)
            fired_rule_id = rule.rule_id

    assert selected_result is not None
    return {
        "engine": "HAYAH Python Forward-Chaining Expert System (v3.11)",
        "fired_rule_id": fired_rule_id,
        "facts": facts,
        "decision": selected_result,
        "inference_trace": trace,
    }


def evaluate_bin_operations(facts: Dict[str, Any]) -> Dict[str, Any]:
    rules = sorted(_build_fleet_rules(), key=lambda r: r.salience, reverse=True)
    trace: List[Dict[str, Any]] = []
    selected_result: Dict[str, Any] | None = None
    fired_rule_id = ""

    for rule in rules:
        matched = rule.condition(facts)
        trace.append(asdict(RuleTrace(
            rule_id=rule.rule_id,
            salience=rule.salience,
            domain=rule.domain,
            title_en=rule.title_en,
            title_ar=rule.title_ar,
            matched=matched,
            condition_summary_en=rule.condition_summary_en,
            condition_summary_ar=rule.condition_summary_ar,
            action_taken_en=rule.action_taken_en if matched else "Condition not met — skipped",
            action_taken_ar=rule.action_taken_ar if matched else "لم يتحقق الشرط — تم التجاوز",
        )))
        if matched and selected_result is None:
            selected_result = rule.effect(facts)
            fired_rule_id = rule.rule_id

    maintenance_flags: List[Dict[str, str]] = []
    if float(facts.get("battery_pct", 100)) < 25 and not bool(facts.get("solar_charging", True)):
        maintenance_flags.append({
            "code": "MNT-PWR-LOW",
            "en": "Low battery (<25%) without solar charge — notify Host maintenance.",
            "ar": "انخفاض البطارية (<25%) دون شحن شمسي — إشعار صيانة الجهة المستضيفة.",
        })
    if float(facts.get("sensor_drift_mm", 0)) > 15:
        maintenance_flags.append({
            "code": "MNT-ULT-DRIFT",
            "en": "Ultrasonic sensor variance >15mm — wipe sensor dome.",
            "ar": "انحراف حساس الامتلاء >15مم — يلزم تنظيف ومعايرة.",
        })
    if float(facts.get("organic_temp_c", 24)) >= 36:
        maintenance_flags.append({
            "code": "MNT-BIO-VENT",
            "en": "Activate carbon-filter ventilation fan in Food Waste bay.",
            "ar": "تشغيل مروحة الفلتر الكربوني في حجرة مخلفات الطعام.",
        })

    assert selected_result is not None
    return {
        "engine": "HAYAH Python Fleet Operations Expert System (v3.11)",
        "fired_rule_id": fired_rule_id,
        "facts": facts,
        "decision": {
            **selected_result,
            "maintenance_flags": maintenance_flags,
        },
        "inference_trace": trace,
    }


def get_knowledge_base_catalog() -> Dict[str, Any]:
    waste_rules = _build_waste_rules()
    fleet_rules = _build_fleet_rules()
    return {
        "python_version": "3.11",
        "waste_rules": [
            {
                "rule_id": r.rule_id,
                "salience": r.salience,
                "domain": r.domain,
                "title_en": r.title_en,
                "title_ar": r.title_ar,
                "condition_en": r.condition_summary_en,
                "condition_ar": r.condition_summary_ar,
                "action_en": r.action_taken_en,
                "action_ar": r.action_taken_ar,
            }
            for r in sorted(waste_rules, key=lambda x: x.salience, reverse=True)
        ],
        "fleet_rules": [
            {
                "rule_id": r.rule_id,
                "salience": r.salience,
                "domain": r.domain,
                "title_en": r.title_en,
                "title_ar": r.title_ar,
                "condition_en": r.condition_summary_en,
                "condition_ar": r.condition_summary_ar,
                "action_en": r.action_taken_en,
                "action_ar": r.action_taken_ar,
            }
            for r in sorted(fleet_rules, key=lambda x: x.salience, reverse=True)
        ],
    }
