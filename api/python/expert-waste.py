import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python_engine"))

from web import make_handler, sanitize_waste, evaluate_waste_item  # noqa: E402

handler = make_handler(lambda b: evaluate_waste_item(sanitize_waste(b)), method="POST")
