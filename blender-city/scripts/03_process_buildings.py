"""Stage 4: Building extrusion prep with OSM height -> levels -> 600m local median fallback."""
import argparse
import hashlib
import json
import math
import statistics

M_PER_DEG_LAT = 111132.92


def to_local_xy(lon: float, lat: float, anchor_lon: float, anchor_lat: float):
    m_per_deg_lon = 111412.84 * math.cos(math.radians(anchor_lat))
    return ((lon - anchor_lon) * m_per_deg_lon, (lat - anchor_lat) * M_PER_DEG_LAT)


def deterministic_rand(seed_str: str) -> float:
    h = int(hashlib.md5(seed_str.encode()).hexdigest()[:8], 16)
    return h / 0xFFFFFFFF


def parse_height(props: dict):
    if "height" in props:
        try:
            return float(str(props["height"]).lower().replace("m", "").strip()), "tag"
        except ValueError:
            pass
    if "building:levels" in props:
        try:
            return float(props["building:levels"]) * 3.4, "levels"
        except ValueError:
            pass
    return None, "estimate"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    args = ap.parse_args()
    cfg = json.load(open(args.config))
    a_lon, a_lat = cfg["anchor"]["lon"], cfg["anchor"]["lat"]
    inner_r = cfg["inner_radius_m"]

    fc = json.load(open("data/processed/buildings.geojson"))
    records, known = [], []

    for idx, feat in enumerate(fc["features"]):
        geom = feat["geometry"]
        if geom["type"] not in ("Polygon", "MultiPolygon"):
            continue
        ring = geom["coordinates"][0][0] if geom["type"] == "MultiPolygon" else geom["coordinates"][0]
        coords_xy = [to_local_xy(x, y, a_lon, a_lat) for x, y in ring]
        if len(coords_xy) < 3:
            continue
        cx = sum(p[0] for p in coords_xy) / len(coords_xy)
        cy = sum(p[1] for p in coords_xy) / len(coords_xy)
        area_m2 = abs(
            0.5
            * sum(
                coords_xy[i][0] * coords_xy[i + 1][1] - coords_xy[i + 1][0] * coords_xy[i][1]
                for i in range(len(coords_xy) - 1)
            )
        )
        props = feat.get("properties", {})
        h, src = parse_height(props)
        if h is not None:
            known.append((cx, cy, h))
        records.append(
            {
                "id": str(props.get("@id", idx)),
                "name": props.get("name", ""),
                "zone": "inner" if math.hypot(cx, cy) <= inner_r else "outer",
                "cx": cx,
                "cy": cy,
                "area": area_m2,
                "height": h,
                "src": src,
                "coords": coords_xy,
                "btype": props.get("building", "yes"),
            }
        )

    global_med = float(statistics.median(k[2] for k in known)) if known else 11.5
    for r in records:
        if r["height"] is None:
            if r["area"] < 70:
                r["height"] = 4.0 + 3.0 * deterministic_rand(r["id"])
            else:
                local = [k[2] for k in known if math.hypot(k[0] - r["cx"], k[1] - r["cy"]) <= 600.0]
                base = float(statistics.median(local)) if len(local) >= 30 else global_med
                r["height"] = max(4.5, base * (0.85 + 0.30 * deterministic_rand(r["id"])))

    with open("data/processed/buildings_local.json", "w") as f:
        json.dump(records, f)
    inner_n = sum(r["zone"] == "inner" for r in records)
    print(f"Processed {len(records)} buildings (inner={inner_n}, outer={len(records) - inner_n})")


if __name__ == "__main__":
    main()
