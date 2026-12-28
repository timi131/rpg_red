"""Private, asynchronous two-player rooms backed by SQLite."""
import base64
import hashlib
import json
import os
import re
import secrets
import sqlite3
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get("GAME_DB", "/data/georgrand.sqlite3"))
LIMIT = 2 * 1024 * 1024
ROOM = re.compile(r"/api/rooms/([a-f0-9]{24})$")
TOKEN = re.compile(r"[A-Za-z0-9_-]{43}$")


def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.execute("PRAGMA journal_mode=WAL")
    db.execute("""CREATE TABLE IF NOT EXISTS rooms (
        id TEXT PRIMARY KEY, token0 TEXT NOT NULL, token1 TEXT NOT NULL,
        rev INTEGER NOT NULL, turn INTEGER NOT NULL, save TEXT NOT NULL)""")
    return db


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def validate(save, turn):
    # Prevent markup injection when snapshots are rendered by the other browser.
    def walk(v, depth=0):
        if depth > 30:
            raise ValueError("depth")
        if isinstance(v, str):
            if len(v) > 4000 or any(c in v for c in '<>&"\x00') or "'" in v:
                raise ValueError("unsafe text")
        elif isinstance(v, dict):
            for k, x in v.items():
                if k in ("__proto__", "constructor", "prototype"):
                    raise ValueError("unsafe key")
                walk(k, depth+1)
                walk(x, depth+1)
        elif isinstance(v, list):
            for x in v:
                walk(x, depth+1)
        elif isinstance(v, float) and not (-1e12 <= v <= 1e12):
            raise ValueError("number")
    walk(save)
    s, m = save["state"], save["map"]
    if s["seat"] != turn or len(s["seats"]) != 2 or not 1 <= s["day"] <= 100000:
        raise ValueError("turn")
    if len(m["nodes"]) > 500 or len(m["terrain"]) > 144*144:
        raise ValueError("map")
    if s["playerKingdomId"] != s["seats"][turn]["playerKingdomId"]:
        raise ValueError("seat")
    if any(not isinstance(x, dict) for x in s["seats"]):
        raise ValueError("seat")
    return json.dumps(save, ensure_ascii=False, allow_nan=False, separators=(",", ":"))


class Handler(BaseHTTPRequestHandler):
    server_version = "Georgrand"
    def respond(self, code, payload):
        data = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def auth(self, row):
        value = self.headers.get("Authorization", "")
        token = value.removeprefix("Bearer ")
        if not value.startswith("Bearer ") or not TOKEN.fullmatch(token):
            return None
        h = digest(token)
        for i in range(2):
            if secrets.compare_digest(h, row[i]):
                return i
        return None

    def do_GET(self):
        if self.path == "/api/health":
            return self.respond(200, {"ok": True})
        match = ROOM.fullmatch(self.path)
        if match:
            with connect() as db:
                row = db.execute("SELECT token0,token1,rev,turn,save FROM rooms WHERE id=?", (match[1],)).fetchone()
            seat = self.auth(row) if row else None
            if seat is None:
                return self.respond(404, {"error": "room"})
            return self.respond(200, {"seat": seat, "rev": row[2], "turn": row[3], "save": json.loads(row[4])})
        path = self.path.split("?", 1)[0]
        if path in ("/", "/index.html", "/play-4.4.1.html", "/play-4.4.2.html", "/play-4.4.3.html", "/play-4.5.html", "/play-4.5.1.html", "/play-4.6.html", "/play-4.7.html", "/play-4.7.1.html", "/play-4.8.0.html", "/play-4.9.0.html", "/play-5.0.0.html", "/play-5.1.0.html", "/launch-5.1.0.html", "/play-5.2.0.html", "/launch-5.2.0.html", "/play-5.3.0.html", "/launch-5.3.0.html", "/play-5.4.0.html", "/launch-5.4.0.html", "/manifest.webmanifest", "/service-worker.js"):
            file = ROOT / (path.lstrip("/") or "index.html")
        elif re.fullmatch(r"/assets/[a-zA-Z0-9_.-]+\.(?:js|css|png|jpg|webp|svg)", path):
            file = ROOT / path.lstrip("/")
        else:
            return self.respond(404, {"error": "missing"})
        if not file.is_file():
            return self.respond(404, {"error": "missing"})
        data = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "application/manifest+json" if file.name == "manifest.webmanifest" else (mimetypes.guess_type(file)[0] or "application/octet-stream"))
        if file.name in ("service-worker.js", "manifest.webmanifest"):
            self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        # Permit only the exact, generated inline scripts; keep all other restrictions.
        script_policy = "'self'"
        if file.suffix == ".html":
            self.send_header("Cache-Control", "no-cache")
            for script in re.findall(rb"<script>(.*?)</script>", data, re.DOTALL):
                digest64 = base64.b64encode(hashlib.sha256(script).digest()).decode("ascii")
                script_policy += " 'sha256-" + digest64 + "'"
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src " + script_policy + "; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        try:
            if self.headers.get_content_type() != "application/json":
                return self.respond(415, {"error": "content type"})
            n = int(self.headers.get("Content-Length", "0"))
            if not 0 < n <= LIMIT:
                return self.respond(413, {"error": "size"})
            body = json.loads(self.rfile.read(n))
            if self.path == "/api/rooms":
                save = validate(body["save"], 0)
                room, a, b = secrets.token_hex(12), secrets.token_urlsafe(32), secrets.token_urlsafe(32)
                with connect() as db:
                    db.execute("INSERT INTO rooms VALUES(?,?,?,?,?,?)", (room, digest(a), digest(b), 0, 0, save))
                return self.respond(201, {"room": room, "token": a, "invite": b, "rev": 0})
            match = ROOM.fullmatch(self.path)
            if not match:
                return self.respond(404, {"error": "missing"})
            with connect() as db:
                db.execute("BEGIN IMMEDIATE")
                row = db.execute("SELECT token0,token1,rev,turn,save FROM rooms WHERE id=?", (match[1],)).fetchone()
                seat = self.auth(row) if row else None
                if seat is None:
                    return self.respond(404, {"error": "room"})
                if seat != row[3] or body["rev"] != row[2]:
                    return self.respond(409, {"error": "stale or wrong turn"})
                save = validate(body["save"], 1-seat)
                db.execute("UPDATE rooms SET rev=rev+1,turn=?,save=? WHERE id=?", (1-seat, save, match[1]))
            return self.respond(200, {"rev": row[2]+1, "turn": 1-seat})
        except (ValueError, KeyError, TypeError, RecursionError, OverflowError):
            return self.respond(400, {"error": "invalid save"})


if __name__ == "__main__":
    DB.parent.mkdir(parents=True, exist_ok=True)
    with connect():
        pass
    ThreadingHTTPServer(("0.0.0.0", 8080), Handler).serve_forever()
