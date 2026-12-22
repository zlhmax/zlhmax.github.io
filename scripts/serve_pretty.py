#!/usr/bin/env python3
"""Static preview server that mimics GitHub Pages' routing for a subsite.

Why this exists: `python -m http.server` answers 404 for `/starter/about` when
the file on disk is `about.html`, and it cannot mount a build output under
`/starter/`. GitHub Pages does both, so previewing with the stock server sends
you chasing bugs that only exist locally.

Features
- optional base path (`--prefix /starter`, default none)
- extensionless URLs fall back to `<path>.html`, then `<path>/index.html`
- unknown paths answer **404 with the body of `404.html`** (correct status *and*
  a readable page). Do NOT answer 200 to make the page visible: a double
  response (send 200, then let the parent send again) yields an empty body, and
  a 200 also makes it impossible to verify that a renamed route is really gone.
- threaded: the stock `TCPServer` serves one request at a time, so a page with a
dozen images leaves later requests queued until Chromium gives up — the images
render as broken icons and you go hunting for a build bug that does not exist.

Usage
    python scripts/serve_pretty.py 8098 <dist dir> [/starter]

Run the subsite on its own port (e.g. 8098) and the main site on another (8099)
so both can be compared side by side.

Windows pitfall: two processes may bind the same port without error, and the
requests keep going to the **older** one — after editing this file and
restarting, behaviour looks unchanged. Before restarting, kill every listener
and confirm the count is 0:

    powershell -NoProfile -Command "Get-Process pythonw -EA SilentlyContinue | Stop-Process -Force; \
      (Get-NetTCPConnection -LocalPort 8098 -State Listen -EA SilentlyContinue | Measure-Object).Count"

`taskkill //F //PID` through git-bash can silently do nothing; the PowerShell
one-liner above is the reliable form.
"""
import http.server
import os
import sys
from http.server import ThreadingHTTPServer

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8098
ROOT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else ".")
PREFIX = ("/" + sys.argv[3].strip("/")) if len(sys.argv) > 3 and sys.argv[3].strip("/") else ""


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path: str) -> str:
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if PREFIX:
            if clean == PREFIX:
                clean = PREFIX + "/"
            if clean.startswith(PREFIX + "/"):
                clean = clean[len(PREFIX):]
            elif clean != "/":
                clean = "/"
        if clean.endswith("/"):
            clean += "index.html"
        target = os.path.join(ROOT, clean.lstrip("/"))
        if os.path.isfile(target):
            return target
        if not os.path.splitext(target)[1] and os.path.isfile(target + ".html"):
            return target + ".html"
        nested = os.path.join(target, "index.html")
        if os.path.isfile(nested):
            return nested
        return os.path.join(ROOT, "404.html")

    def do_GET(self):
        path = self.translate_path(self.path)
        if os.path.basename(path) == "404.html":
            try:
                with open(path, "rb") as fh:
                    body = fh.read()
            except OSError:
                body = b"Not Found"
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()

    def log_message(self, fmt, *args):
        pass


ThreadingHTTPServer.allow_reuse_address = True
with ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as httpd:
    print(f"serving {ROOT} at http://127.0.0.1:{PORT}{PREFIX or ''}/")
    httpd.serve_forever()
