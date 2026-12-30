# whozdgt.github.io

The front page for whozdgt's apps: <https://whozdgt.github.io>

| Address | File |
| --- | --- |
| `/` | `index.html`: both apps, with a link to each page |
| `/olink/` | `olink/index.html`, with Olink itself to try out on it |
| `/olink/app/` | That try-out: Olink's own screens, joined to a pretend phone (`olink/app/pretend/`) |
| `/streamline/` | Not here: it's `docs/` in [whozdgt/streamline](https://github.com/whozdgt/streamline) |

Plain HTML and CSS, nothing to build. `style.css` and `site.js` are shared
with Streamline's site; `pages.css` is what these pages add. The look someone
picks (Midnight or Classic) is remembered across all of them.

**When Olink's look changes**, run `tools/refresh-olink.sh path/to/Olink`. It
copies Olink's screens in again and leaves the pretend phone alone. Nothing
people do in the try-out leaves their browser: files dropped on it aren't
opened, only their names are shown.

Try it with `python3 -m http.server`, then open <http://localhost:8000>.

Fonts: Inter (SIL Open Font License) and TeX Gyre Heros (GUST Font License),
both in `assets/fonts` with their licences.
