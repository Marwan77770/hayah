"""
HAYAH Python Circular Economy & Carbon Impact Modeling Engine
-------------------------------------------------------------
Computes multi-month diversion, CO2e mitigation, compost generation,
energy recovery, and economic value in pure Python.
"""

from __future__ import annotations
from typing import Any, Dict, List


def simulate_impact(payload: Dict[str, Any]) -> Dict[str, Any]:
    num_bins = max(1, int(payload.get("num_bins", 25)))
    daily_kg_per_bin = max(5.0, float(payload.get("daily_kg_per_bin", 65.0)))
    diversion_rate_pct = min(98.0, max(10.0, float(payload.get("diversion_rate_pct", 78.0))))
    horizon_months = min(36, max(3, int(payload.get("horizon_months", 12))))

    diversion_ratio = diversion_rate_pct / 100.0
    # Stream composition inside smart bin: 52% recyclable, 36% organic, 12% residual
    recyclable_share = 0.52
    organic_share = 0.36

    monthly_series: List[Dict[str, Any]] = []
    cum_diverted_tons = 0.0
    cum_co2_tons = 0.0
    cum_value_egp = 0.0

    for m in range(1, horizon_months + 1):
        # Adoption ramp-up during first 3 months
        adoption_factor = min(1.0, 0.72 + 0.1 * m)
        total_kg = num_bins * daily_kg_per_bin * 30.0 * adoption_factor
        diverted_tons = (total_kg * diversion_ratio) / 1000.0
        recycled_tons = diverted_tons * (recyclable_share / (recyclable_share + organic_share))
        composted_tons = diverted_tons * (organic_share / (recyclable_share + organic_share))

        # Emission factors: ~1.85 tCO2e/t recyclables, ~0.82 tCO2e/t diverted organics
        co2_tons = recycled_tons * 1.85 + composted_tons * 0.82
        # Value factors (EGP): 14,500 EGP/t sorted recyclables, 3,200 EGP/t compost + landfill tipping savings
        value_egp = recycled_tons * 14500.0 + composted_tons * 3200.0 + diverted_tons * 950.0

        cum_diverted_tons += diverted_tons
        cum_co2_tons += co2_tons
        cum_value_egp += value_egp

        monthly_series.append({
            "month": m,
            "diverted_tons": round(diverted_tons, 2),
            "co2_tons": round(co2_tons, 2),
            "value_egp": round(value_egp, 0),
            "cum_diverted_tons": round(cum_diverted_tons, 2),
            "cum_co2_tons": round(cum_co2_tons, 2),
        })

    # Clean energy saved (kWh) & trees equivalent (1 mature tree absorbs ~21.7 kg CO2/year)
    energy_saved_mwh = round(cum_diverted_tons * 2.45, 1)
    trees_equivalent = int(round((cum_co2_tons * 1000.0) / 21.7))
    landfill_m3_saved = round(cum_diverted_tons * 1.75, 1)
    compost_yield_tons = round(cum_diverted_tons * 0.24, 1)

    return {
        "engine": "HAYAH Python Circular Impact Model",
        "inputs": {
            "num_bins": num_bins,
            "daily_kg_per_bin": daily_kg_per_bin,
            "diversion_rate_pct": diversion_rate_pct,
            "horizon_months": horizon_months,
        },
        "totals": {
            "diverted_tons": round(cum_diverted_tons, 1),
            "co2_avoided_tons": round(cum_co2_tons, 1),
            "economic_value_egp": round(cum_value_egp, 0),
            "economic_value_usd": round(cum_value_egp / 49.0, 0),
            "energy_saved_mwh": energy_saved_mwh,
            "trees_equivalent": trees_equivalent,
            "landfill_m3_saved": landfill_m3_saved,
            "compost_yield_tons": compost_yield_tons,
        },
        "monthly_series": monthly_series,
    }
