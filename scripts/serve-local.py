"""Local preview server: pythonw has no usable stdout/stderr, so redirect both
   to a log file before starting http.server (otherwise every request raises in
   log_message and the connection closes with an empty response)."""
import functools
import http.server
import os
import sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist"))
LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "serve-local.log")
log = open(LOG, "a", buffering=1, encoding="utf-8")
sys.stdout = sys.stderr = log

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
srv = http.server.ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("PORT", "8099"))), handler)
print("serving", ROOT)
srv.serve_forever()
