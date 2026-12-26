#!/bin/sh
# Build every book and the landing page into dist/.
set -eu
cd "$(dirname "$0")"
mkdir -p dist
cp site/index.html site/reader.js dist/
for book in books/*/; do
  slug=$(basename "$book")
  cp site/book.css "$book"
  mdbook build "$book" --dest-dir "$PWD/dist/$slug"
done
python3 add_reader_ui.py
