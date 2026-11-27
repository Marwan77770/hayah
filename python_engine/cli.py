"""
CLI Dispatcher for HAYAH Python Engine
Reads JSON payload from stdin and dispatches to the requested Python module.
"""

from __future__ import annotations
import json
import sys

from expert_system import (
    evaluate_waste_item,
    evaluate_bin_operations,
    get_knowledge_base_catalog,
)
from route_optimizer import optimize_collection_route
from impact_calculator import simulate_impact


def main() -> None:
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Missing command argument"}))
        sys.exit(1)

    command = sys.argv[1]
    raw = sys.stdin.read().strip()
    payload = json.loads(raw) if raw else {}

    if command == "waste":
        result = evaluate_waste_item(payload)
    elif command == "fleet":
        result = evaluate_bin_operations(payload)
    elif command == "rules":
        result = get_knowledge_base_catalog()
    elif command == "route":
        result = optimize_collection_route(payload)
    elif command == "impact":
        result = simulate_impact(payload)
    else:
        print(json.dumps({"error": f"Unknown command: {command}"}))
        sys.exit(1)

    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
