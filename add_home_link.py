#!/usr/bin/env python3
"""Put a link to the novel list in the top bar of every built page."""
import pathlib

LINK = '<a class="site-home" href="../">全部小说</a>'
ANCHOR = '<div class="left-buttons">'
for page in pathlib.Path(__file__).parent.glob("dist/*/*.html"):
    html = page.read_text(encoding="utf-8")
    if 'class="left-buttons"' not in html:
        continue  # toc.html has no top bar
    if html.count(ANCHOR) != 1:
        raise SystemExit(f"{page}: top bar not found. Check the mdBook version.")
    page.write_text(html.replace(ANCHOR, ANCHOR + LINK), encoding="utf-8")
