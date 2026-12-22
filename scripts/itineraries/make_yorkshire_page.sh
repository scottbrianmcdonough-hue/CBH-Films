#!/bin/bash
# Build the Yorkshire itinerary mock-up end to end, as make_lake_page.sh does the Lake District's:
# page -> bold pass -> tidy (single file + site folder: index.html, css/, images/) -> PDF -> zip, plus the map pins CSV.
# Then run `node compare.js yorkshire` to check the tidy versions render identical to the untidied page.
set -euo pipefail
R=$(cd "$(dirname "$0")/../.." && pwd)
S=$R/scripts/itineraries
IMG=$R/public/itineraries/yorkshire
D=$R/out/itineraries
O=$D/yorkshire-itinerary-page-mockup.html
SITE=$D/yorkshire-itinerary-site
mkdir -p "$D"
python3 "$S/build_yorkshire_page_site.py" "$IMG" "$R/public/brand/cbh-logo-on-light.svg" "$O"
python3 "$S/scan_bold.py" "$O" yorkshire
cp "$O" /dev/shm/before.html   # the untidied page, for compare.js
rm -rf "$SITE"
REGION_THE=Yorkshire python3 "$S/tidy_site.py" "$O" "$IMG" "$SITE"
node "$S/pdfit.js" yorkshire-itinerary-page-mockup
python3 -c "import sys; sys.path.insert(0, '$S'); import yorkshire_map; open('$D/yorkshire-map-pins.csv', 'w').write(yorkshire_map.csv())"
(cd "$D" && rm -f yorkshire-itinerary-site.zip && zip -qr yorkshire-itinerary-site.zip yorkshire-itinerary-site)
echo "built: $O, $SITE (+ .zip), the PDF and yorkshire-map-pins.csv"
