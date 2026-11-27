"""
HAYAH Python Fleet Route Optimizer
----------------------------------
Urgency-Weighted Nearest-Neighbor + 2-Opt Path Refinement in pure Python.
Compares a fixed municipal schedule (visiting every bin regardless of fill)
against HAYAH's IoT threshold-filtered & 2-Opt optimized collection route.
"""

from __future__ import annotations
import math
from typing import Any, Dict, List, Tuple


def _dist(a: Tuple[float, float], b: Tuple[float, float]) -> float:
    # Scale coordinate grid units (0..100) to realistic district kilometers (~0.12 km/unit)
    return math.hypot(a[0] - b[0], a[1] - b[1]) * 0.12


def _route_distance(points: List[Tuple[float, float]], depot: Tuple[float, float]) -> float:
    if not points:
        return 0.0
    total = _dist(depot, points[0])
    for i in range(len(points) - 1):
        total += _dist(points[i], points[i + 1])
    total += _dist(points[-1], depot)
    return total


def _two_opt(ordered: List[Dict[str, Any]], depot: Tuple[float, float]) -> List[Dict[str, Any]]:
    if len(ordered) < 3:
        return ordered
    best = list(ordered)
    improved = True
    while improved:
        improved = False
        best_d = _route_distance([(b["x"], b["y"]) for b in best], depot)
        for i in range(len(best) - 1):
            for j in range(i + 1, len(best)):
                candidate = best[:i] + list(reversed(best[i : j + 1])) + best[j + 1 :]
                cand_d = _route_distance([(b["x"], b["y"]) for b in candidate], depot)
                if cand_d + 1e-6 < best_d:
                    best = candidate
                    best_d = cand_d
                    improved = True
    return best


def optimize_collection_route(payload: Dict[str, Any]) -> Dict[str, Any]:
    bins: List[Dict[str, Any]] = payload.get("bins", [])
    depot_raw = payload.get("depot", {"x": 12, "y": 82})
    depot = (float(depot_raw.get("x", 12)), float(depot_raw.get("y", 82)))
    threshold_pct = float(payload.get("threshold_pct", 55))

    naive_coords = [(float(b["x"]), float(b["y"])) for b in bins]
    naive_distance_km = round(_route_distance(naive_coords, depot), 2)

    active_bins = [
        b for b in bins
        if max(float(b.get("fill_pct", 0)), float(b.get("organic_fill_pct", 0))) >= threshold_pct
        or float(b.get("organic_temp_c", 22)) >= 34
    ]
    skipped_bins = [b for b in bins if b not in active_bins]

    # Nearest-Neighbor with Urgency weighting
    unvisited = list(active_bins)
    ordered: List[Dict[str, Any]] = []
    curr = depot
    while unvisited:
        def score(b: Dict[str, Any]) -> float:
            d = _dist(curr, (float(b["x"]), float(b["y"])))
            max_fill = max(float(b.get("fill_pct", 0)), float(b.get("organic_fill_pct", 0)))
            urgency_discount = 0.78 if max_fill >= 85 or float(b.get("organic_temp_c", 22)) >= 34 else 1.0
            return d * urgency_discount

        nxt = min(unvisited, key=score)
        ordered.append(nxt)
        curr = (float(nxt["x"]), float(nxt["y"]))
        unvisited.remove(nxt)

    # Refine with 2-Opt TSP swap
    optimized = _two_opt(ordered, depot)
    optimized_coords = [(float(b["x"]), float(b["y"])) for b in optimized]
    optimized_distance_km = round(_route_distance(optimized_coords, depot), 2)

    distance_saved_km = round(max(0.0, naive_distance_km - optimized_distance_km), 2)
    distance_saved_pct = round(
        (distance_saved_km / naive_distance_km) * 100.0 if naive_distance_km > 0 else 0.0, 1
    )
    # Diesel collection truck ~ 0.92 kg CO2 per km + 0.35 L fuel per km
    fuel_saved_liters = round(distance_saved_km * 0.35, 2)
    co2_saved_kg = round(distance_saved_km * 0.92, 2)
    recovered_kg = round(sum(float(b.get("est_kg", 45)) for b in optimized), 1)

    return {
        "engine": "HAYAH Python 2-Opt Fleet Optimizer",
        "depot": {"x": depot[0], "y": depot[1]},
        "threshold_pct": threshold_pct,
        "total_bins": len(bins),
        "visited_count": len(optimized),
        "skipped_count": len(skipped_bins),
        "ordered_stops": [
            {
                "stop_index": idx + 1,
                "id": b["id"],
                "name_en": b["name_en"],
                "name_ar": b["name_ar"],
                "x": b["x"],
                "y": b["y"],
                "fill_pct": b.get("fill_pct", 0),
                "organic_fill_pct": b.get("organic_fill_pct", 0),
                "est_kg": b.get("est_kg", 45),
            }
            for idx, b in enumerate(optimized)
        ],
        "skipped_ids": [b["id"] for b in skipped_bins],
        "metrics": {
            "naive_distance_km": naive_distance_km,
            "optimized_distance_km": optimized_distance_km,
            "distance_saved_km": distance_saved_km,
            "distance_saved_pct": distance_saved_pct,
            "fuel_saved_liters": fuel_saved_liters,
            "co2_saved_kg": co2_saved_kg,
            "recovered_payload_kg": recovered_kg,
        },
    }
