"""Stage 3: NASA SRTM 30m DEM fetcher + morphological bare-earth opening filter."""
import argparse
import json
import time
import urllib.request

import numpy as np
from scipy.ndimage import gaussian_filter, grey_opening


def fetch_srtm_grid(bbox: dict, step_deg: float = 0.001):
    lats = np.arange(bbox["south"], bbox["north"] + step_deg, step_deg)
    lons = np.arange(bbox["west"], bbox["east"] + step_deg, step_deg)
    grid = np.zeros((len(lats), len(lons)), dtype=np.float32)

    coords = [(float(la), float(lo)) for la in lats for lo in lons]
    batch_size = 100
    elevs = []
    for i in range(0, len(coords), batch_size):
        batch = coords[i : i + batch_size]
        loc_str = "|".join(f"{la:.6f},{lo:.6f}" for la, lo in batch)
        url = f"https://api.opentopodata.org/v1/srtm30m?locations={loc_str}"
        req = urllib.request.Request(url, headers={"User-Agent": "BikeDelhiNCR/1.0"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode())
        elevs.extend([res.get("elevation") or 212.0 for res in data["results"]])
        time.sleep(1.05)  # Respect OpenTopoData free tier 1 req/sec

    grid[:] = np.array(elevs, dtype=np.float32).reshape(len(lats), len(lons))
    return lats, lons, grid


def bare_earth_filter(grid, size: int = 5, sigma: float = 1.2):
    # Remove rooftops/canopy spikes while preserving Delhi Ridge & Yamuna floodplains
    opened = grey_opening(grid, size=(size, size))
    return gaussian_filter(opened, sigma=sigma)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    args = ap.parse_args()
    cfg = json.load(open(args.config))
    lats, lons, raw = fetch_srtm_grid(cfg["bbox_outer"], step_deg=0.001)
    bare = bare_earth_filter(raw)
    np.savez("data/processed/dem_delhi.npz", lats=lats, lons=lons, elev=bare, raw=raw)
    print(f"Saved DEM: shape={bare.shape}, min={bare.min():.1f}m, max={bare.max():.1f}m")


if __name__ == "__main__":
    main()
