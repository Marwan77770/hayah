import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python_engine"))

from web import make_handler, rules_payload  # noqa: E402

handler = make_handler(rules_payload, method="GET")
