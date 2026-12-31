#!/usr/bin/env bash
set -euo pipefail
mkdir -p data/raw data/processed

PBF="data/raw/northern-zone-latest.osm.pbf"
if [ ! -f "$PBF" ]; then
  curl -L -o "$PBF" "https://download.geofabrik.de/asia/india/northern-zone-latest.osm.pbf"
fi

# Clip to Delhi NCR outer box (west,south,east,north)
CLIP="data/raw/delhi_clip.osm.pbf"
osmium extract -b 77.1520,28.5450,77.3070,28.6800 "$PBF" -o "$CLIP" --overwrite

# Filter separate thematic layers
osmium tags-filter "$CLIP" w/building r/building -o data/raw/buildings.osm.pbf --overwrite
osmium tags-filter "$CLIP" w/highway -o data/raw/roads.osm.pbf --overwrite
osmium tags-filter "$CLIP" w/natural=water w/waterway=riverbank r/natural=water -o data/raw/water.osm.pbf --overwrite
osmium tags-filter "$CLIP" w/leisure=park w/landuse=grass w/landuse=forest -o data/raw/parks.osm.pbf --overwrite
osmium tags-filter "$CLIP" n/natural=tree -o data/raw/trees.osm.pbf --overwrite

# Export to GeoJSON for Python processing
for layer in buildings roads water parks trees; do
  osmium export "data/raw/${layer}.osm.pbf" -o "data/processed/${layer}.geojson" --overwrite
done
echo "Done: OSM layers exported to data/processed/"
