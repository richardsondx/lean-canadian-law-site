"""Recompute bounded comparisons through the Semantica kernel."""
from http.server import BaseHTTPRequestHandler
import json
import re

from semantic_cases import check

ORIGIN = "https://law.nshipyard.com"


def supported(key):
    if type(key) is not str or len(key) > 48:
        return False
    if re.fullmatch(r"logic:[12]:(same|negate|either|first)|[01]:flag:[01]", key):
        return True
    deadline = re.fullmatch(r"fintrac:(0|[1-9][0-9]{0,2})", key)
    if deadline:
        return int(deadline[1]) <= 365
    fields = re.fullmatch(r"(\d{1,10}):(<=|>=):(<|<=|>|>=):(\d{1,10})", key)
    if not fields:
        return False
    original, direction, edit, proposed = fields.groups()
    n, m = int(original), int(proposed)
    return edit[0] == direction[0] and max(0, n - 10) <= m <= n + 10


class handler(BaseHTTPRequestHandler):
    def reply(self, status, payload=None):
        self.send_response(status)
        self.send_header("Access-Control-Allow-Origin", ORIGIN)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        if payload is not None:
            self.wfile.write(json.dumps(payload).encode())

    def do_OPTIONS(self):
        self.reply(204)

    def do_POST(self):
        if self.headers.get("Origin") != ORIGIN:
            return self.reply(403, {"error": "Origin unavailable"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 64:
                raise ValueError()
            key = json.loads(self.rfile.read(length))
            if not supported(key):
                raise ValueError()
        except (ValueError, UnicodeError):
            return self.reply(400, {"error": "Unsupported bounded comparison"})
        self.reply(200, check(key))
