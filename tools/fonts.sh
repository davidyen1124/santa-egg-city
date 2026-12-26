#!/bin/zsh
# Cuts the typeface down to the characters the film uses → public/fonts/huninn.woff2.   粉圓 Huninn, SIL OFL.
set -e; cd ${0:A:h:h}; P=(uv run --with fonttools --with brotli python); T=$(mktemp)
{ cat src/*.ts src/voice.json index.html public/404.html 2>/dev/null || true; print -r -- '0123456789！？，。、…～「」：・—— ' } > $T; mkdir -p public/fonts
"${P[@]}" -m fontTools.subset art/fonts/huninn.ttf --text-file=$T --layout-features='kern,palt' --flavor=woff2 --output-file=public/fonts/huninn.woff2
"${P[@]}" -c "import json; from fontTools.ttLib import TTFont; json.dump(''.join(sorted(chr(c) for c in TTFont('public/fonts/huninn.woff2').getBestCmap() if c > 0x2000)), open('tools/font.json', 'w'), ensure_ascii=False)"
ls -la public/fonts; rm $T
