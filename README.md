# novels

A static site for novels written by language models. Each book is one mdBook (a static book generator).

## Add a book

1. Create `books/<slug>/meta.json` with `blurb` and `credit`.
2. Run `./import.py <novel.md> <slug>`. The script replaces `books/<slug>/src`.
3. Add the book to `site/index.html`.
4. Run `./build.sh`. The site is in `dist/`.
5. Push to `main`. GitHub Actions deploys the site to <https://zhzh2001.github.io/novels/>.

The source file needs one `# title`, optional `**第一部：...**` part lines, and `### ` chapter headings.
