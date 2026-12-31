.PHONY: fetch dem process preview scene qc qc-web render all
CONFIG ?= config/delhi_ncr.json

all: fetch dem process preview scene qc render

fetch:
	bash scripts/01_fetch_osm.sh $(CONFIG)

dem:
	python3 scripts/02_fetch_dem.py --config $(CONFIG)

process:
	python3 scripts/03_process_buildings.py --config $(CONFIG)

preview:
	python3 scripts/04_check_map.py --config $(CONFIG)

scene:
	blender --background --python-exit-code 1 \
		--python scripts/05_build_scene.py -- \
		--config $(CONFIG) --out delhi_ncr.blend

qc:
	blender --background delhi_ncr.blend --python-exit-code 1 \
		--python scripts/qc_tests.py

qc-web:
	python3 scripts/qc_tests.py --chunks ../public/chunks

render:
	blender --background delhi_ncr.blend --python-exit-code 1 \
		--python scripts/05_build_scene.py -- \
		--config $(CONFIG) --render-only --res 3840x2160
