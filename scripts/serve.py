#!/usr/bin/env python3
"""Tiny static server for dist/: directory-format Astro output (/posts/<slug>/ -> posts/<slug>/index.html, /journal/ -> journal/index.html)."""
import http.server, os, sys, functools

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist")

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        candidates = []
        rel = path.lstrip("/")
        if rel == "":
            candidates.append("index.html")
        elif rel.endswith("/"):
            candidates.append(os.path.join(rel, "index.html"))
        elif "." not in os.path.basename(rel):
            # Astro 目录式输出（build.format: directory）：/posts/x/ → posts/x/index.html
            candidates.append(os.path.join(rel, "index.html"))
            candidates.append(rel + ".html")
        if path.startswith("/assets/"):
            candidates.insert(0, rel)
        for c in candidates:
            if os.path.isfile(os.path.join(ROOT, c)):
                self.path = "/" + c
                break
        return super().do_GET()
    def log_message(self, *args):
        pass

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8100
    handler = functools.partial(Handler, directory=ROOT)
    os.chdir(ROOT)
    http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()
