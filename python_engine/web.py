"""
Vercel serverless adapter for the HAYAH Python engine.
Mirrors the validation/sanitizing logic that used to live in server.ts.
"""
from __future__ import annotations

import json
import os
from http.server import BaseHTTPRequestHandler

from expert_system import (
    evaluate_waste_item,
    evaluate_bin_operations,
    get_knowledge_base_catalog,
)
from route_optimizer import optimize_collection_route
from impact_calculator import simulate_impact

HERE = os.path.dirname(os.path.abspath(__file__))


def _num(value, default, lo, hi):
    try:
        n = float(value if value is not None else default)
    except (TypeError, ValueError):
        n = float(default)
    return min(hi, max(lo, n))


def sanitize_waste(b):
    valid = {"plastic", "paper", "glass", "metal", "biological", "cardboard",
             "trash", "battery", "shoes", "clothes", "pharma_vial"}
    material = b.get("material") if b.get("material") in valid else "plastic"
    return {
        "material": material,
        "contamination_pct": _num(b.get("contamination_pct"), 10, 0, 100),
        "moisture_pct": _num(b.get("moisture_pct"), 15, 0, 100),
        "weight_grams": _num(b.get("weight_grams"), 45, 5, 20000),
        "has_liquid_residue": bool(b.get("has_liquid_residue")),
        "compost_facility_nearby": b.get("compost_facility_nearby") is not False,
        "battery_detected": bool(b.get("battery_detected")),
        "pharma_mode": bool(b.get("pharma_mode")),
    }


def sanitize_fleet(b):
    zones = {"campus", "mall", "hospital", "residential"}
    return {
        "recyclable_fill_pct": _num(b.get("recyclable_fill_pct"), 45, 0, 100),
        "organic_fill_pct": _num(b.get("organic_fill_pct"), 70, 0, 100),
        "general_fill_pct": _num(b.get("general_fill_pct"), 30, 0, 100),
        "organic_temp_c": _num(b.get("organic_temp_c"), 35, 5, 60),
        "hours_since_pickup": _num(b.get("hours_since_pickup"), 26, 0, 240),
        "battery_pct": _num(b.get("battery_pct"), 82, 0, 100),
        "solar_charging": b.get("solar_charging") is not False,
        "sensor_drift_mm": _num(b.get("sensor_drift_mm"), 4, 0, 100),
        "zone_type": b.get("zone_type") if b.get("zone_type") in zones else "campus",
    }


def sanitize_route(b):
    raw = b.get("bins") if isinstance(b.get("bins"), list) else []
    bins = []
    for idx, item in enumerate(raw[:30]):
        item = item if isinstance(item, dict) else {}
        bins.append({
            "id": str(item.get("id") or f"BIN-{idx + 1}")[:24],
            "name_en": str(item.get("name_en") or f"Node {idx + 1}")[:60],
            "name_ar": str(item.get("name_ar") or f"نقطة {idx + 1}")[:60],
            "x": _num(item.get("x"), 50, 0, 100),
            "y": _num(item.get("y"), 50, 0, 100),
            "fill_pct": _num(item.get("fill_pct"), 50, 0, 100),
            "organic_fill_pct": _num(item.get("organic_fill_pct"), 40, 0, 100),
            "organic_temp_c": _num(item.get("organic_temp_c"), 24, 5, 60),
            "est_kg": _num(item.get("est_kg"), 45, 1, 500),
        })
    depot = b.get("depot") if isinstance(b.get("depot"), dict) else {}
    return {
        "bins": bins,
        "threshold_pct": _num(b.get("threshold_pct"), 55, 20, 95),
        "depot": {"x": _num(depot.get("x"), 12, -1e6, 1e6),
                  "y": _num(depot.get("y"), 84, -1e6, 1e6)},
    }


def sanitize_impact(b):
    return {
        "num_bins": _num(b.get("num_bins"), 25, 1, 5000),
        "daily_kg_per_bin": _num(b.get("daily_kg_per_bin"), 65, 5, 500),
        "diversion_rate_pct": _num(b.get("diversion_rate_pct"), 78, 10, 98),
        "horizon_months": _num(b.get("horizon_months"), 12, 3, 36),
    }


def rules_payload(_body):
    catalog = get_knowledge_base_catalog()
    preview = ""
    path = os.path.join(HERE, "expert_system.py")
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            preview = f.read()[:6500]
    return {**catalog, "source_preview": preview}


def make_handler(run, method="POST"):
    """Build a Vercel-compatible handler class around a callable(body) -> dict."""

    class handler(BaseHTTPRequestHandler):
        def _send(self, status, data):
            raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(raw)

        def _handle(self, body):
            try:
                self._send(200, run(body))
            except Exception as exc:  # noqa: BLE001
                self._send(500, {"error": str(exc) or "Python engine error"})

        def do_GET(self):
            if method != "GET":
                self._send(405, {"error": "Method not allowed"})
                return
            self._handle({})

        def do_POST(self):
            if method != "POST":
                self._send(405, {"error": "Method not allowed"})
                return
            try:
                length = int(self.headers.get("Content-Length") or 0)
                if length > 1_000_000:
                    self._send(413, {"error": "Payload too large"})
                    return
                body = json.loads(self.rfile.read(length) or b"{}")
                if not isinstance(body, dict):
                    body = {}
            except (ValueError, json.JSONDecodeError):
                body = {}
            self._handle(body)

        def log_message(self, *args):  # silence default logging
            pass

    return handler
