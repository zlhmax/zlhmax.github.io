"""Preview the subsite the way GitHub Pages will serve it.

Run:  python scripts/serve_pretty.py [port] [root]
The build output (dist/) is served under /starter/, extension-less URLs are
resolved to their .html twin, and unknown paths fall back to 404.html.
"""

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8098
ROOT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.abspath("dist")
PREFIX = "/starter"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        clean = path.split("?", 1)[0].split("#", 1)[0]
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
        candidate = os.path.join(target, "index.html")
        if os.path.isfile(candidate):
            return candidate
        return os.path.join(ROOT, "404.html")

    def do_GET(self):
        # 未知路径：像 GitHub Pages 一样返回 404 状态 + 404.html 的内容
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

    def log_message(self, fmt, *args):  # quiet
        pass


if __name__ == "__main__":
    print(f"serving {ROOT} at http://127.0.0.1:{PORT}{PREFIX}/")
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
