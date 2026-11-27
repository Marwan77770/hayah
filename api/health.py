import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "python_engine"))

from web import make_handler  # noqa: E402

handler = make_handler(lambda _b: {"status": "ok", "pythonEngine": "ready"}, method="GET")
