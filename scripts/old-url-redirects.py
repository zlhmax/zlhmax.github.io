"""Old URLs → new URLs.

GitHub Pages cannot send real 301s, so each retired address gets a tiny HTML
stub: meta refresh + canonical + a plain link, which search engines follow as a
permanent redirect and humans never notice.

Mapping (old Ryze site → new site):
    /blog/<slug>/        → /posts/<slug>/
    /blog/page/2/        → /blog/2/
    /portfolio/          → /itinerary/
    /portfolio/page/2/   → /itinerary/2/
    /portfolio/<slug>/   → /itinerary/<slug>/

Usage: python scripts/old-url-redirects.py dist
"""
import os
import re
import sys

SITE = "https://www.lhzhang.cn"

dist = sys.argv[1] if len(sys.argv) > 1 else "dist"

posts = sorted(
    d for d in os.listdir(os.path.join(dist, "posts"))
    if os.path.isdir(os.path.join(dist, "posts", d))
)
projects = sorted(
    d for d in os.listdir(os.path.join(dist, "itinerary"))
    if os.path.isdir(os.path.join(dist, "itinerary", d)) and not d.isdigit()
)

pairs = [(f"/blog/{s}/", f"/posts/{s}/") for s in posts]
pairs += [("/blog/page/2/", "/blog/2/")]
pairs += [("/portfolio/", "/itinerary/"), ("/portfolio/page/2/", "/itinerary/2/")]
pairs += [(f"/portfolio/{s}/", f"/itinerary/{s}/") for s in projects]

TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved to {to}</title>
<link rel="canonical" href="{site}{to}">
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="0; url={to}">
<style>
  body {{ font: 16px/1.6 -apple-system, "Segoe UI", system-ui, sans-serif;
         margin: 18vh auto; max-width: 34rem; padding: 0 1.5rem; color: #111; }}
  a {{ color: #111; }}
</style>
</head>
<body>
<p>This page has moved to <a href="{to}">{site}{to}</a>.</p>
</body>
</html>
"""

made = []
for src, dst in pairs:
    out = os.path.join(dist, src.strip("/").replace("/", os.sep), "index.html")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(TEMPLATE.format(to=dst, site=SITE))
    made.append((src, dst))

print("  redirect stubs: %d" % len(made))
for src, dst in made:
    print("    %-34s -> %s" % (src, dst))
