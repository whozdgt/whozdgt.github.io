#!/bin/sh
# Puts Olink's own screens into olink/app/, where its page runs them with a pretend phone.
# Run this after Olink's look changes:   tools/refresh-olink.sh ../Olink
# Only olink/app/pretend/ is written for this site; everything else in olink/app/ is a copy.
set -eu
from="${1:?Say where your copy of Olink is, for example: tools/refresh-olink.sh ../Olink}/src"
here="$(cd "$(dirname "$0")/.." && pwd)"
to="$here/olink/app"
mkdir -p "$to/locales" "$to/assets/phones"
cp "$from/main.js" "$from/i18n.js" "$from/phones.js" "$to/"
cp "$from/locales/en.json" "$from/locales/zh-CN.json" "$to/locales/"
cp "$from"/assets/phones/bar-*.webp "$to/assets/phones/"
# Pictures and fonts the site already has are used from there, so nobody downloads them twice.
sed -e 's#\./assets/glass-#/assets/glass-#g' -e 's#\./assets/grain\.png#/assets/grain.png#g' \
    -e 's#\./fonts/Inter-roman\.var\.woff2#/assets/fonts/Inter.woff2#' \
    -e 's#\./fonts/TeXGyreHeros-Bold\.woff2#/assets/fonts/TeXGyreHeros-Bold.woff2#' \
    "$from/styles.css" > "$to/styles.css"
sed -e 's#\./assets/olink-mark\.svg#/assets/olink/olink-mark.svg#' \
    -e 's#^\( *\)<link rel="stylesheet" href="\./styles\.css" />#&\n\1<link rel="stylesheet" href="./pretend/pretend.css" />\n\1<meta name="robots" content="noindex" />#' \
    -e 's#^\( *\)<script type="module" src="\./main\.js"></script>#\1<script type="module" src="./pretend/computer.js"></script>\n&#' \
    "$from/index.html" > "$to/index.html"
grep -q 'pretend/computer.js' "$to/index.html" && grep -q 'pretend/pretend.css' "$to/index.html" || { echo "Olink's index.html has changed: check the lines this script looks for." >&2; exit 1; }
echo "olink/app/ now matches $from"
