"""Serve the Ohya website and record Cloud waitlist signups."""

import json
import mimetypes
import os
import re
import sqlite3
from contextlib import closing
from pathlib import Path
from urllib.parse import parse_qs
from wsgiref.simple_server import make_server

ROOT = Path(__file__).resolve().parent
DATABASE = Path(os.getenv("WAITLIST_DB", "~/.local/share/ohya-web/waitlist.sqlite3")).expanduser().resolve()
if DATABASE.is_relative_to(ROOT):
    raise ValueError("Keep WAITLIST_DB outside the public directory.")

EMAIL = re.compile(r"[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"
                   r"(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+", re.ASCII)


def join(environ):
    if environ.get("CONTENT_TYPE", "").split(";")[0] != "application/x-www-form-urlencoded":
        return "415 Unsupported Media Type"
    try:
        size = int(environ.get("CONTENT_LENGTH") or "0")
        if not 0 < size <= 1024:
            return "400 Bad Request"
        data = environ["wsgi.input"].read(size).decode()
        email = parse_qs(data, max_num_fields=1)["email"][0].strip().lower()
    except (ValueError, KeyError):
        return "400 Bad Request"
    local = email.partition("@")[0]
    if (len(email) > 254 or len(local) > 64 or local.strip(".") != local
            or ".." in local or not EMAIL.fullmatch(email)):
        return "400 Bad Request"

    try:
        DATABASE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        with closing(sqlite3.connect(DATABASE)) as db, db:
            db.execute("""CREATE TABLE IF NOT EXISTS waitlist (
                email TEXT PRIMARY KEY, joined_at TEXT DEFAULT CURRENT_TIMESTAMP
            )""")
            db.execute("INSERT INTO waitlist(email) VALUES (?) ON CONFLICT(email) DO NOTHING", (email,))
    except (sqlite3.Error, OSError):
        return "503 Service Unavailable"
    return "200 OK"


def application(environ, start_response):
    path = environ["PATH_INFO"]
    method = environ["REQUEST_METHOD"]
    if path == "/api/waitlist" and method == "POST":
        status = join(environ)
        start_response(status, [("Content-Type", "application/json"), ("Cache-Control", "no-store")])
        return [json.dumps({"joined": status == "200 OK"}).encode()]

    file = (ROOT / (path.lstrip("/") or "index.html")).resolve()
    public = file.is_relative_to(ROOT / "assets") or file in (
        ROOT / "index.html", ROOT / "app.js", ROOT / "motion.js", ROOT / "styles.css")
    if method in ("GET", "HEAD") and public and file.is_file():
        mime = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        size = file.stat().st_size
        headers = [("Content-Type", mime), ("Accept-Ranges", "bytes")]
        status, start, end = "200 OK", 0, size
        # Browsers request a single byte range when seeking in a video.
        match = re.fullmatch(r"bytes=([0-9]{1,19})-([0-9]{0,19})", environ.get("HTTP_RANGE", ""))
        if match and method == "GET":
            start = int(match[1])
            if match[2]:
                end = min(size, int(match[2]) + 1)
            if start >= end:
                start_response("416 Range Not Satisfiable", [("Content-Range", f"bytes */{size}")])
                return [b""]
            status = "206 Partial Content"
            headers.append(("Content-Range", f"bytes {start}-{end - 1}/{size}"))
        headers.append(("Content-Length", str(end - start)))
        start_response(status, headers)
        if method == "HEAD":
            return []
        with file.open("rb") as stream:
            stream.seek(start)
            return [stream.read(end - start)]
    start_response("404 Not Found", [("Content-Type", "text/plain")])
    return [b"Not found"]


if __name__ == "__main__":
    with make_server("127.0.0.1", 8173, application) as server:
        server.serve_forever()
