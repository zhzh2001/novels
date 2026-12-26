#!/usr/bin/env python3
"""Add the novel list link and the reading settings to every built page."""
import hashlib
import pathlib

ROOT = pathlib.Path(__file__).parent
SCRIPT = ROOT / "site/reader.js"
# The hash in the URL makes browsers load a changed script at once.
VERSION = hashlib.sha256(SCRIPT.read_bytes()).hexdigest()[:8]

# The script runs in the head, so saved settings apply before the first paint.
EDITS = {
    "</head>": f'<script src="../reader.js?v={VERSION}"></script></head>',
    '<div class="left-buttons">': '<div class="left-buttons"><a class="site-home" href="../">全部小说</a>',
    '<div class="right-buttons">': '<div class="right-buttons"><button id="reader-toggle" class="icon-button" type="button"'
    ' title="阅读设置" aria-label="阅读设置" aria-expanded="false" aria-controls="reader-panel">Aa</button>',
}
for page in ROOT.glob("dist/*/*.html"):
    html = page.read_text(encoding="utf-8")
    if 'class="left-buttons"' not in html:
        continue  # toc.html has no top bar
    for old, new in EDITS.items():
        if html.count(old) != 1:
            raise SystemExit(f"{page}: expected one {old}. Check the mdBook version.")
        html = html.replace(old, new)
    page.write_text(html, encoding="utf-8")
