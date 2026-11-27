import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python_engine"))

from web import make_handler, sanitize_route, optimize_collection_route  # noqa: E402

handler = make_handler(lambda b: optimize_collection_route(sanitize_route(b)), method="POST")
