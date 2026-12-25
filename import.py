#!/usr/bin/env python3
"""Split a novel file into mdBook chapters.

Usage: import.py SOURCE.md SLUG
The source has one "# title", bold "**第N部：...**" part lines, and "### chapter" headings.
"""
import json
import pathlib
import re
import shutil
import sys

src, slug = pathlib.Path(sys.argv[1]).expanduser(), sys.argv[2]
root = pathlib.Path(__file__).parent / "books" / slug
meta = json.loads((root / "meta.json").read_text(encoding="utf-8"))
out = root / "src"
shutil.rmtree(out, ignore_errors=True)
out.mkdir(parents=True)

text = src.read_text(encoding="utf-8")
title = re.match(r"# (.+)", text).group(1).strip()
summary = [f"# {title}\n", f"[{title}](index.md)\n"]
index = [f"# {title}\n", meta["blurb"] + "\n", meta["credit"] + "\n"]
(out / "index.md").write_text("\n".join(index), encoding="utf-8")

n = 0
for block in re.split(r"(?m)^(?=### |\*\*第.+部[:：])", text)[1:]:
    head, _, body = block.partition("\n")
    if head.startswith("**"):
        summary.append(f"\n# {head.strip('* ')}\n")
        continue
    name = head[4:].strip()
    body = re.sub(r"(?m)^####", "##", body).strip()
    body = re.sub(r"(\n+---)+\s*$", "", body)
    # Markdown ignores ** beside Chinese punctuation, so write the tags directly.
    body = re.sub(r"\*\*(?=\S)([^*\n]+?)\*\*", r"<strong>\1</strong>", body)
    body = re.sub(r"(?<!\*)\*(?=[^\s*])([^*\n]+?)\*(?!\*)", r"<em>\1</em>", body)
    if "创作说明" in name:
        name, file = "创作说明（含剧透）", "afterword.md"
        summary.append(f"\n---\n\n[{name}]({file})")
    else:
        n += 1
        file = f"ch{n:02}.md"
        summary.append(f"- [{name}]({file})")
    (out / file).write_text(f"# {name}\n\n{body}\n", encoding="utf-8")
(out / "SUMMARY.md").write_text("\n".join(summary) + "\n", encoding="utf-8")
(root / "book.toml").write_text(f'''[book]
title = "{title}"
authors = ["zhzh2001"]
language = "zh-CN"

[output.html]
default-theme = "light"
preferred-dark-theme = "navy"
no-section-label = true
additional-css = ["book.css"]

[output.html.search]
enable = false

[output.html.print]
enable = true
''', encoding="utf-8")
print(f"{title}: {n} chapters")
