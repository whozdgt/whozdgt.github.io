# whozdgt.github.io

The front page for whozdgt's apps: <https://whozdgt.github.io>

| Address | File |
| --- | --- |
| `/` | `index.html`: both apps, with a link to each page |
| `/olink/` | `olink/index.html` |
| `/donate/` | `donate/index.html`: what donations pay for, and the board |
| `/streamline/` | Not here: it's `docs/` in [whozdgt/streamline](https://github.com/whozdgt/streamline) |

Plain HTML and CSS, nothing to build. `style.css` and `site.js` are shared
with Streamline's site; `pages.css` is what these pages add. The look someone
picks (Midnight or Classic) is remembered across all of them.

**To add someone to the donation board** (only with their OK), open
`donate/index.html` and put `<li class="drop"><span>Their name</span></li>`
above the empty droplets.

Try it with `python3 -m http.server`, then open <http://localhost:8000>.

Fonts: Inter (SIL Open Font License) and TeX Gyre Heros (GUST Font License),
both in `assets/fonts` with their licences.
