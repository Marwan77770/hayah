from http.server import BaseHTTPRequestHandler
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "python_engine"))

from web import handle_post, send_json, sanitize_impact, simulate_impact  # noqa: E402


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        handle_post(self, lambda b: simulate_impact(sanitize_impact(b)))

    def do_GET(self):
        send_json(self, 405, {"error": "Method not allowed"})

    def log_message(self, *args):
        pass
