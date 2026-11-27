import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python_engine"))

from web import make_handler, sanitize_impact, simulate_impact  # noqa: E402

handler = make_handler(lambda b: simulate_impact(sanitize_impact(b)), method="POST")
