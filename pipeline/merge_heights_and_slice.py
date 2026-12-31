#!/usr/bin/env python3
"""
Code 4.2 — Height Fusion, Delhi Architectural Classification & 500m Spatial Slicer.

Supports two modes:
  1. Full GIS mode (requires geopandas, shapely, rasterio, numpy):
     Fuses Overture Maps GeoJSON + Google Open Buildings 2.5D GeoTIFF + Copernicus 30m DEM.
  2. --mock-cp mode (pure Python stdlib — zero external dependencies):
     Generates geospatially accurate Core Delhi NCR 500m chunks anchored at
     Connaught Place (28.6315°N, 77.2167°E, elev=216.0m) covering:
       - Connaught Place Inner / Middle / Outer Circles (Blocks A-N) & Radial Roads
       - Barakhamba Road stepped high-rise corridor
       - Janpath, Sansad Marg & Kasturba Gandhi Marg
       - Kartavya Path ceremonial lawns, canals & Rashtrapati Bhavan silhouette
       - India Gate C-Hexagon & Canopy
       - Jantar Mantar, Khan Market, Lodhi Garden, Humayun's Tomb
       - Chandni Chowk & Red Fort (Lahori Gate)
       - Qutub Minar, Lotus Temple, AIIMS Flyover & DLF CyberHub (Gurugram)
       - Elevated DMRC Blue/Yellow/Rapid Metro viaducts
"""

from __future__ import annotations

import argparse
import json
import math
import os
import random
from collections import defaultdict
from typing import Any

# World Origin: Connaught Place Central Park (Algorithm 2.1)
ORIGIN_LAT = 28.6315
ORIGIN_LON = 77.2167
ORIGIN_ELEV = 216.0
EARTH_RADIUS = 6378137.0
CHUNK_SIZE = 500.0

ZONES = {
    "CONNAUGHT_PLACE": (77.213, 28.627, 77.224, 28.636),  # 1: White Georgian colonnades
    "LUTYENS_DELHI": (77.195, 28.595, 77.238, 28.626),    # 2: Low-rise bungalows, sandstone
    "OLD_DELHI": (77.218, 28.645, 77.248, 28.665),        # 3: Dense Chandni Chowk mixed-use
    "CYBER_HUB": (77.080, 28.485, 77.105, 28.505),        # 4: Glass curtain-wall towers
}

ROAD_WIDTHS = {
    "motorway": 18.0,
    "trunk": 16.0,
    "primary": 14.0,
    "secondary": 10.5,
    "tertiary": 8.0,
    "residential": 6.0,
    "service": 4.0,
}


def latlon_to_enu(lon: float, lat: float) -> tuple[float, float]:
    lat0 = math.radians(ORIGIN_LAT)
    d_lon = math.radians(lon - ORIGIN_LON)
    d_lat = math.radians(lat - ORIGIN_LAT)
    x = EARTH_RADIUS * d_lon * math.cos(lat0)
    z = -EARTH_RADIUS * d_lat  # -Z is North in Three.js
    return round(x, 2), round(z, 2)


def enu_to_latlon(x: float, z: float) -> tuple[float, float]:
    lat0 = math.radians(ORIGIN_LAT)
    lon = ORIGIN_LON + math.degrees(x / (EARTH_RADIUS * math.cos(lat0)))
    lat = ORIGIN_LAT - math.degrees(z / EARTH_RADIUS)
    return lon, lat


def classify_zone(lon: float, lat: float, height: float) -> int:
    for idx, (_, (x0, y0, x1, y1)) in enumerate(ZONES.items(), start=1):
        if x0 <= lon <= x1 and y0 <= lat <= y1:
            return idx
    return 5 if height > 28.0 else 0


def signed_area(ring: list[list[float]]) -> float:
    s = 0.0
    n = len(ring)
    for i in range(n):
        x0, z0 = ring[i]
        x1, z1 = ring[(i + 1) % n]
        s += x0 * z1 - x1 * z0
    return 0.5 * s


def ensure_ccw(ring: list[list[float]]) -> list[list[float]]:
    # In XZ plane with +Y up, outward winding for vertical walls built p0->p1 with (-dz, dx)
    # requires positive signed area in XZ? Let's verify:
    # Square (0,0)->(0,1)->(1,1)->(1,0): edge (0,0)->(0,1) dx=0,dz=1 -> nx=-1,nz=0 (OUTWARD!)
    # Signed area = 0*1-0*0 + 0*1-1*1 + 1*0-1*1 + 1*0-0*0 = -2 < 0
    return ring if signed_area(ring) < 0 else list(reversed(ring))


def ensure_cw_hole(ring: list[list[float]]) -> list[list[float]]:
    return ring if signed_area(ring) > 0 else list(reversed(ring))


def point_to_segment_dist(px: float, pz: float, ax: float, az: float, bx: float, bz: float) -> float:
    vx, vz = bx - ax, bz - az
    wx, wz = px - ax, pz - az
    denom = vx * vx + vz * vz
    if denom < 1e-6:
        return math.hypot(px - ax, pz - az)
    t = max(0.0, min(1.0, (wx * vx + wz * vz) / denom))
    cx, cz = ax + t * vx, az + t * vz
    return math.hypot(px - cx, pz - cz)


def rect_ring(cx: float, cz: float, w: float, d: float, angle: float = 0.0) -> list[list[float]]:
    hw, hd = w * 0.5, d * 0.5
    ca, sa = math.cos(angle), math.sin(angle)
    pts = []
    for lx, lz in [(-hw, -hd), (-hw, hd), (hw, hd), (hw, -hd)]:
        rx = cx + lx * ca - lz * sa
        rz = cz + lx * sa + lz * ca
        pts.append([round(rx, 2), round(rz, 2)])
    return ensure_ccw(pts)


def courtyard_ring(cx: float, cz: float, w: float, d: float, thickness: float, angle: float = 0.0):
    ext = rect_ring(cx, cz, w, d, angle)
    hw, hd = max(2.0, w * 0.5 - thickness), max(2.0, d * 0.5 - thickness)
    ca, sa = math.cos(angle), math.sin(angle)
    hole = []
    for lx, lz in [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]:
        rx = cx + lx * ca - lz * sa
        rz = cz + lx * sa + lz * ca
        hole.append([round(rx, 2), round(rz, 2)])
    return ext, [ensure_cw_hole(hole)]


def arc_block(r_in: float, r_out: float, a0: float, a1: float, segs: int = 10) -> list[list[float]]:
    pts = []
    for i in range(segs + 1):
        a = a0 + (a1 - a0) * (i / segs)
        pts.append([round(math.cos(a) * r_out, 2), round(math.sin(a) * r_out, 2)])
    for i in range(segs, -1, -1):
        a = a0 + (a1 - a0) * (i / segs)
        pts.append([round(math.cos(a) * r_in, 2), round(math.sin(a) * r_in, 2)])
    return ensure_ccw(pts)


def load_exclusions(landmarks_path: str) -> list[tuple[float, float, float, float]]:
    if not os.path.exists(landmarks_path):
        return []
    boxes = []
    with open(landmarks_path, "r", encoding="utf-8") as f:
        for lm in json.load(f):
            coords = lm["exclusion_geojson"]["coordinates"][0]
            xs, zs = [], []
            for lon, lat in coords:
                x, z = latlon_to_enu(lon, lat)
                xs.append(x)
                zs.append(z)
            boxes.append((min(xs), min(zs), max(xs), max(zs)))
    return boxes


def in_any_box(x: float, z: float, boxes: list[tuple[float, float, float, float]], margin: float = 0.0) -> bool:
    for x0, z0, x1, z1 in boxes:
        if x0 - margin <= x <= x1 + margin and z0 - margin <= z <= z1 + margin:
            return True
    return False


def build_mock_delhi_ncr(out_dir: str, landmarks_path: str):
    """Generates exact-coordinate Core Delhi NCR + Hero Hub chunks without needing external GeoTIFFs."""
    rng = random.Random(20261231)
    os.makedirs(out_dir, exist_ok=True)
    # Remove old generated chunks to avoid stale tiles
    for name in os.listdir(out_dir):
        if name.startswith("chunk_") and name.endswith(".json"):
            os.remove(os.path.join(out_dir, name))

    exclusions = load_exclusions(landmarks_path)
    chunks: dict[tuple[int, int], dict[str, Any]] = defaultdict(
        lambda: {"buildings": [], "roads": [], "parks": [], "water": [], "viaducts": [], "meta": {}}
    )
    road_segments: list[tuple[float, float, float, float, float]] = []
    b_counter = 0

    def chunk_for(x: float, z: float) -> tuple[int, int]:
        return (int(math.floor(x / CHUNK_SIZE)), int(math.floor(z / CHUNK_SIZE)))

    def add_road(pts_xz: list[tuple[float, float]], width: float, cls: str, name: str, bridge: bool = False, y_off: float = 0.11):
        pts_3d = [[round(x, 2), round(y_off + (6.5 if bridge else 0.0), 2), round(z, 2)] for x, z in pts_xz]
        # Register collision-clearance segments for non-bridge roads
        if not bridge:
            for i in range(len(pts_xz) - 1):
                road_segments.append((pts_xz[i][0], pts_xz[i][1], pts_xz[i + 1][0], pts_xz[i + 1][1], width * 0.5))
        # Assign sub-segments to chunks so long roads don't disappear outside one chunk
        cur_pts = [pts_3d[0]]
        cur_key = chunk_for(pts_3d[0][0], pts_3d[0][2])
        for p in pts_3d[1:]:
            pk = chunk_for(p[0], p[2])
            cur_pts.append(p)
            if pk != cur_key:
                chunks[cur_key]["roads"].append({"pts": cur_pts, "w": width, "cls": cls, "bridge": bridge, "name": name})
                cur_pts = [p]
                cur_key = pk
        if len(cur_pts) >= 2:
            chunks[cur_key]["roads"].append({"pts": cur_pts, "w": width, "cls": cls, "bridge": bridge, "name": name})

    def add_park(ring: list[list[float]], name: str):
        cx = sum(p[0] for p in ring) / len(ring)
        cz = sum(p[1] for p in ring) / len(ring)
        chunks[chunk_for(cx, cz)]["parks"].append({"ext": ensure_ccw(ring), "name": name})

    def add_water(ring: list[list[float]], name: str):
        cx = sum(p[0] for p in ring) / len(ring)
        cz = sum(p[1] for p in ring) / len(ring)
        chunks[chunk_for(cx, cz)]["water"].append({"ext": ensure_ccw(ring), "name": name})

    def add_viaduct(pts_xz: list[tuple[float, float]], line: str, y: float = 11.5):
        pts_3d = [[round(x, 2), round(y, 2), round(z, 2)] for x, z in pts_xz]
        cur_pts = [pts_3d[0]]
        cur_key = chunk_for(pts_3d[0][0], pts_3d[0][2])
        for p in pts_3d[1:]:
            pk = chunk_for(p[0], p[2])
            cur_pts.append(p)
            if pk != cur_key:
                chunks[cur_key]["viaducts"].append({"pts": cur_pts, "line": line})
                cur_pts = [p]
                cur_key = pk
        if len(cur_pts) >= 2:
            chunks[cur_key]["viaducts"].append({"pts": cur_pts, "line": line})

    def clear_of_roads(ext: list[list[float]], extra: float = 4.5) -> bool:
        # Check building vertices & centroid against all road centerlines
        cx = sum(p[0] for p in ext) / len(ext)
        cz = sum(p[1] for p in ext) / len(ext)
        samples = ext + [[cx, cz]]
        for sx, sz in samples:
            for ax, az, bx, bz, hw in road_segments:
                if abs(sx - ax) > 120 and abs(sx - bx) > 120 and (sx - ax) * (sx - bx) > 0:
                    continue
                if abs(sz - az) > 120 and abs(sz - bz) > 120 and (sz - az) * (sz - bz) > 0:
                    continue
                if point_to_segment_dist(sx, sz, ax, az, bx, bz) < hw + extra:
                    return False
        return True

    def add_building(
        ext: list[list[float]],
        h: float,
        zone: int,
        holes: list[list[list[float]]] | None = None,
        y0: float = 0.0,
        color: str | None = None,
        check_roads: bool = True,
        check_exclusions: bool = True,
        roof_type: str = "flat",
    ):
        nonlocal b_counter
        cx = sum(p[0] for p in ext) / len(ext)
        cz = sum(p[1] for p in ext) / len(ext)
        if check_exclusions and in_any_box(cx, cz, exclusions, margin=4.0):
            return False
        if check_roads and not clear_of_roads(ext, extra=4.0):
            return False
        b_counter += 1
        chunks[chunk_for(cx, cz)]["buildings"].append(
            {
                "id": f"dl_{b_counter}",
                "ext": ensure_ccw(ext),
                "holes": [ensure_cw_hole(hl) for hl in (holes or [])],
                "h": round(h, 2),
                "y0": round(y0, 2),
                "zone": zone,
                "color": color,
                "roof": roof_type,
                "facades": {},
            }
        )
        return True

    # ============================================================
    # 1. CONNAUGHT PLACE (Exact center 0, 0)
    # ============================================================
    def circle_pts(radius: float, segs: int = 72, offset_x: float = 0.0, offset_z: float = 0.0):
        return [
            (offset_x + math.cos(2 * math.pi * i / segs) * radius,
             offset_z + math.sin(2 * math.pi * i / segs) * radius)
            for i in range(segs + 1)
        ]

    # Central Park green lawn
    park_pts = [[round(math.cos(2 * math.pi * i / 48) * 114, 2),
                 round(math.sin(2 * math.pi * i / 48) * 114, 2)] for i in range(48)]
    add_park(park_pts, "Central Park, Connaught Place")

    # Inner, Middle, Outer ring roads (smooth 72-segment rings)
    add_road(circle_pts(128.0, 72), 16.0, "primary", "Connaught Place Inner Circle")
    add_road(circle_pts(194.0, 72), 12.0, "secondary", "Connaught Place Middle Circle")
    add_road(circle_pts(264.0, 72), 18.0, "trunk", "Rajiv Chowk Outer Circle")

    # Exact Landmark Coordinates (ENU)
    ig_x, ig_z = latlon_to_enu(77.2295, 28.6129)     # India Gate (+1252, +2071)
    km_x, km_z = latlon_to_enu(77.2273, 28.6001)     # Khan Market (+1037, +3496)
    lg_x, lg_z = latlon_to_enu(77.2197, 28.5931)     # Lodhi Garden (+293, +4275)
    ht_x, ht_z = latlon_to_enu(77.2507, 28.5933)     # Humayun's Tomb (+3326, +4253)
    rf_x, rf_z = latlon_to_enu(77.2410, 28.6562)     # Red Fort (+2377, -2750)
    jm_x, jm_z = latlon_to_enu(77.2166, 28.6271)     # Jantar Mantar (-10, +490)
    qm_x, qm_z = latlon_to_enu(77.1855, 28.5245)     # Qutub Minar (-3051, +11912)
    lt_x, lt_z = latlon_to_enu(77.2588, 28.5535)     # Lotus Temple (+4118, +8684)
    ch_x, ch_z = latlon_to_enu(77.0895, 28.4950)     # DLF CyberHub (-12438, +15199)
    ai_x, ai_z = latlon_to_enu(77.2100, 28.5672)     # AIIMS Flyover (-655, +7158)
    rb_x, rb_z = latlon_to_enu(77.1995, 28.6129)     # Rashtrapati Bhavan (-1683, +2071)

    # 8 Radial Roads exiting CP (angle in radians in XZ plane, 0=+X East, pi/2=+Z South)
    radial_angles = [
        (0.0, "Barakhamba Road", 16.0),
        (math.pi * 0.25, "Kasturba Gandhi Marg", 15.0),
        (math.pi * 0.5, "Janpath", 16.0),
        (math.pi * 0.75, "Sansad Marg", 15.0),
        (math.pi, "Baba Kharak Singh Marg", 14.0),
        (math.pi * 1.25, "Panchkuian Road", 14.0),
        (math.pi * 1.5, "Chelmsford Road", 14.0),
        (math.pi * 1.75, "Minto Road", 15.0),
    ]

    # Extend major radials to actual Delhi NCR destinations!
    for ang, name, w in radial_angles:
        sx, sz = math.cos(ang) * 128.0, math.sin(ang) * 128.0
        ex, ez = math.cos(ang) * 900.0, math.sin(ang) * 900.0
        add_road([(sx, sz), (ex, ez)], w, "primary", name)

    # Curved White Georgian Colonnade Blocks A-N (Inner & Outer Circles)
    # Place cleanly between the 8 radial angles with wide road gaps
    for i in range(8):
        a_mid = (i + 0.5) * (math.pi / 4.0)
        # Inner Circle block (A-F feel)
        half_span_in = 0.27
        add_building(
            arc_block(147.0, 179.0, a_mid - half_span_in, a_mid + half_span_in, 8),
            h=11.8,
            zone=1,
            color="#f5f1e8",
            check_roads=False,
            check_exclusions=False,
            roof_type="balustrade",
        )
        # Outer Circle block (G-N feel) — slightly grander height & setback
        half_span_out = 0.29
        add_building(
            arc_block(212.0, 244.0, a_mid - half_span_out, a_mid + half_span_out, 10),
            h=14.6,
            zone=1,
            color="#f4efe4",
            check_roads=False,
            check_exclusions=False,
            roof_type="balustrade",
        )

    # ============================================================
    # 2. SHOWCASE CORRIDOR: CP -> JANPATH -> KARTAVYA PATH -> INDIA GATE
    # ============================================================
    # Janpath continuous boulevard south from CP (0, 264) -> (0, ig_z)
    add_road([(0.0, 880.0), (0.0, ig_z), (0.0, km_z)], 16.0, "trunk", "Janpath")
    # Kasturba Gandhi Marg diagonal straight to India Gate C-Hexagon!
    kg_start_x, kg_start_z = math.cos(math.pi * 0.25) * 850.0, math.sin(math.pi * 0.25) * 850.0
    add_road([(kg_start_x, kg_start_z), (ig_x - 120, ig_z - 120)], 15.0, "primary", "Kasturba Gandhi Marg")
    # Barakhamba Road extended east toward Mandi House
    add_road([(880.0, 0.0), (1650.0, -90.0), (2050.0, -160.0)], 16.0, "trunk", "Barakhamba Road")
    # Minto Road -> Netaji Subhash Marg -> Chandni Chowk / Red Fort
    add_road([(math.cos(1.75 * math.pi) * 850.0, math.sin(1.75 * math.pi) * 850.0),
              (1250.0, -1350.0), (1850.0, -2100.0), (rf_x - 180, rf_z)], 14.0, "primary", "Netaji Subhash Marg")
    # Sansad Marg -> Central Secretariat / Rashtrapati Bhavan
    add_road([(math.cos(0.75 * math.pi) * 850.0, math.sin(0.75 * math.pi) * 850.0),
              (-850.0, 1280.0), (-1150.0, ig_z)], 15.0, "primary", "Sansad Marg")

    # Kartavya Path (grand ceremonial east-west boulevard!)
    add_road([(rb_x + 220, ig_z), (0.0, ig_z), (ig_x - 200, ig_z)], 22.0, "trunk", "Kartavya Path")
    # Lush Central Vista Lawns + Reflecting Canals flanking Kartavya Path
    add_park(rect_ring((rb_x + 240 + ig_x - 220) * 0.5, ig_z - 95, (ig_x - rb_x - 460), 130), "Kartavya Path North Lawn")
    add_park(rect_ring((rb_x + 240 + ig_x - 220) * 0.5, ig_z + 95, (ig_x - rb_x - 460), 130), "Kartavya Path South Lawn")
    add_water(rect_ring((rb_x + 280 + ig_x - 280) * 0.5, ig_z - 55, (ig_x - rb_x - 560), 22), "Central Vista North Canal")
    add_water(rect_ring((rb_x + 280 + ig_x - 280) * 0.5, ig_z + 55, (ig_x - rb_x - 560), 22), "Central Vista South Canal")

    # India Gate C-Hexagon (6-sided ring road around the hero India Gate monument!)
    hex_r = 165.0
    hex_pts = []
    for i in range(7):
        a = (i % 6) * (math.pi / 3.0) + math.pi / 6.0
        hex_pts.append((ig_x + math.cos(a) * hex_r, ig_z + math.sin(a) * hex_r))
    add_road(hex_pts, 18.0, "trunk", "India Gate C-Hexagon")
    add_park(
        [[round(ig_x + math.cos((i % 6) * (math.pi / 3.0) + math.pi / 6.0) * 146, 2),
          round(ig_z + math.sin((i % 6) * (math.pi / 3.0) + math.pi / 6.0) * 146, 2)] for i in range(6)],
        "India Gate Lawns",
    )
    # Rideable ceremonial road right through the India Gate arch!
    add_road([(ig_x - 210, ig_z), (ig_x + 210, ig_z)], 14.0, "secondary", "Kartavya Path Archway")

    # Spokes out of C-Hexagon to Khan Market, Purana Qila/Humayun, etc.
    add_road([(ig_x - 40, ig_z + hex_r), (km_x, km_z)], 14.0, "primary", "Subramania Bharti Marg")
    add_road([(ig_x + 120, ig_z + 110), (ht_x - 260, ht_z)], 15.0, "primary", "Mathura Road")
    add_road([(ig_x + hex_r, ig_z), (ig_x + 560, ig_z)], 16.0, "primary", "Tilak Marg / Stadium Approach")
    add_road([(km_x, km_z), (lg_x + 60, lg_z)], 12.0, "secondary", "Lodhi Road")

    # Rashtrapati Bhavan & North/South Block (courtyard government Bhawans!)
    for sign, label_h in [(-1, 22.0), (1, 22.0)]:
        ext, holes = courtyard_ring(rb_x + 280, ig_z + sign * 155, 190, 120, 26)
        add_building(ext, h=label_h, zone=2, holes=holes, color="#b87654", check_roads=False, check_exclusions=False)
    ext_rb, holes_rb = courtyard_ring(rb_x - 20, ig_z, 210, 240, 34)
    add_building(ext_rb, h=28.0, zone=2, holes=holes_rb, color="#c48a64", check_roads=False, check_exclusions=False)

    # Barakhamba Road Modern High-Rises (stepped podium + glass/concrete tower)
    tower_specs = [
        (390, -82, 58, 42, 16, 78, "#d8d4cc"),
        (510, -86, 62, 46, 18, 86, "#ccd4dc"),
        (645, -80, 54, 44, 15, 72, "#d8cfc2"),
        (780, -88, 66, 48, 20, 92, "#b8c7d4"),
        (430, 84, 56, 44, 14, 68, "#d4cdc3"),
        (570, 88, 60, 44, 16, 82, "#c8d0d8"),
        (720, 82, 58, 46, 15, 74, "#dfd8cc"),
        (940, -90, 62, 46, 16, 64, "#ccd2d8"),
        (960, 86, 58, 44, 14, 56, "#d7d0c4"),
    ]
    for tx, tz, w, d, podium_h, tower_h, col in tower_specs:
        # Podium with courtyard or stepped massing
        add_building(rect_ring(tx, tz, w, d), h=podium_h, zone=5, color=col, check_roads=True)
        add_building(rect_ring(tx, tz, w * 0.56, d * 0.58), h=tower_h, zone=5, color=col, check_roads=True)

    # Fill Mid-Ring Urban Fabric around CP (320m .. 920m) — rich varied Delhi urban density
    for gx in range(-940, 1280, 82):
        for gz in range(-900, 1080, 82):
            jx = gx + rng.uniform(-16, 16)
            jz = gz + rng.uniform(-16, 16)
            dist = math.hypot(jx, jz)
            if dist < 312 or dist > 990:
                continue
            bw = rng.uniform(28, 62)
            bd = rng.uniform(24, 54)
            ang = rng.uniform(-0.22, 0.22)
            if jz > 330:
                zone = 2  # Lutyens' leafy bungalow & Bhawan belt
                bh = rng.uniform(7.5, 16.0) if rng.random() < 0.78 else rng.uniform(18.0, 26.0)
                col = rng.choice(["#ede5d8", "#d8c3a5", "#c88d68"])
                if rng.random() < 0.42:
                    ext, holes = courtyard_ring(jx, jz, bw, bd, rng.uniform(9, 13), ang)
                    add_building(ext, bh, zone, holes=holes, color=col)
                else:
                    add_building(rect_ring(jx, jz, bw, bd, ang), bh, zone, color=col)
            elif jx > 315 and abs(jz) < 210:
                continue  # Handled by Barakhamba high-rise towers
            elif jz < -290:
                zone = 3 if jx > 40 else 0  # Paharganj / Old Delhi approach mixed fabric
                bh = rng.uniform(9.5, 22.0) if rng.random() < 0.7 else rng.uniform(24.0, 36.0)
                add_building(rect_ring(jx, jz, bw, bd, ang), bh, zone)
            else:
                zone = 5 if rng.random() < 0.16 else 0
                bh = rng.uniform(10.0, 24.0) if zone == 0 else rng.uniform(32.0, 56.0)
                if rng.random() < 0.28:
                    ext, holes = courtyard_ring(jx, jz, bw, bd, rng.uniform(9, 12), ang)
                    add_building(ext, bh, zone, holes=holes)
                else:
                    add_building(rect_ring(jx, jz, bw, bd, ang), bh, zone)

    # Lutyens' Bungalows & Government Bhawans flanking Janpath / KG Marg -> India Gate
    for gz in range(880, int(ig_z) + 1200, 115):
        for gx in [-460, -320, -180, 180, 320, 480, 660, 840, 1020]:
            if abs(gz - ig_z) < 235:
                continue  # Keep Kartavya Path lawns completely open!
            if math.hypot(gx - ig_x, gz - ig_z) < 245:
                continue  # Keep C-Hexagon open!
            if math.hypot(gx - km_x, gz - km_z) < 165:
                continue
            bw = rng.uniform(38, 68)
            bd = rng.uniform(34, 58)
            bh = rng.uniform(8.0, 18.0) if rng.random() < 0.72 else rng.uniform(18.0, 29.0)
            col = rng.choice(["#ebe2d3", "#dfcfb8", "#c88d68", "#d4b496"])
            if rng.random() < 0.4:
                ext, holes = courtyard_ring(gx, gz, bw, bd, 13.0)
                add_building(ext, bh, 2, holes=holes, color=col)
            else:
                add_building(rect_ring(gx, gz, bw, bd), bh, 2, color=col)

    # Outer frame around India Gate & Stadium lawns
    for ang_deg in range(0, 360, 30):
        ang = math.radians(ang_deg)
        if 155 < ang_deg < 205:
            continue  # Open west toward Kartavya Path
        for rr in [310, 430]:
            bx = ig_x + math.cos(ang) * rr
            bz = ig_z + math.sin(ang) * rr
            if abs(bz - ig_z) < 140 and bx < ig_x:
                continue
            add_building(rect_ring(bx, bz, 52, 40, ang), rng.uniform(10, 22), 2, color="#e4d6c0")

    # ============================================================
    # 3. KHAN MARKET (U-shaped boutique market loop)
    # ============================================================
    add_road([(km_x - 110, km_z - 90), (km_x - 110, km_z + 90), (km_x + 110, km_z + 90), (km_x + 110, km_z - 90), (km_x - 110, km_z - 90)], 11.0, "residential", "Khan Market Loop")
    for side_x in [-72, -32, 32, 72]:
        for side_z in [-56, 56]:
            add_building(rect_ring(km_x + side_x, km_z + side_z, 28, 22), rng.uniform(8.5, 11.5), 3, color=rng.choice(["#f4eee2", "#e8d5bd", "#df9e7d", "#b8d0c4"]))

    # ============================================================
    # 4. LODHI GARDEN (Heritage green sanctuary + lake)
    # ============================================================
    add_park(rect_ring(lg_x, lg_z, 540, 420), "Lodhi Garden")
    add_water(rect_ring(lg_x - 40, lg_z + 30, 140, 56, 0.25), "Lodhi Garden Lake")
    add_road([(lg_x - 290, lg_z - 160), (lg_x, lg_z - 160), (lg_x + 290, lg_z - 160)], 12.0, "secondary", "Lodhi Road North")
    add_road([(lg_x - 290, lg_z + 180), (lg_x + 290, lg_z + 180)], 12.0, "secondary", "Amrita Shergill Marg")

    # ============================================================
    # 5. CHANDNI CHOWK & RED FORT (LAHORI GATE)
    # ============================================================
    add_road([(rf_x - 950, rf_z), (rf_x - 120, rf_z)], 18.0, "trunk", "Chandni Chowk")
    add_road([(rf_x - 120, rf_z - 360), (rf_x - 120, rf_z + 360)], 18.0, "trunk", "Netaji Subhash Marg (Red Fort)")
    add_park(rect_ring(rf_x + 120, rf_z, 460, 440), "Red Fort Grounds")
    # Dense Old Delhi colorful mixed-use facades lining Chandni Chowk!
    for ox in range(int(rf_x) - 920, int(rf_x) - 180, 44):
        for side in [-1, 1]:
            for row in range(3):
                bz = rf_z + side * (36 + row * 48)
                bh = rng.uniform(9.5, 19.0)
                col = rng.choice(["#d98b5f", "#c95b48", "#e0b868", "#6f98a6", "#dfd4be", "#b87492"])
                add_building(rect_ring(ox, bz, 36, 30), bh, 3, color=col)

    # ============================================================
    # 6. HUMAYUN'S TOMB (Charbagh symmetrical lawns & channels)
    # ============================================================
    add_park(rect_ring(ht_x, ht_z, 480, 480), "Humayun's Tomb Charbagh")
    add_water(rect_ring(ht_x, ht_z - 150, 12, 160), "Charbagh North Channel")
    add_water(rect_ring(ht_x, ht_z + 150, 12, 160), "Charbagh South Channel")
    add_road([(ht_x - 270, ht_z - 250), (ht_x - 270, ht_z + 250)], 14.0, "primary", "Mathura Road")

    # ============================================================
    # 7. QUTUB MINAR, LOTUS TEMPLE, AIIMS FLYOVER & DLF CYBERHUB
    # ============================================================
    # Qutub Minar Complex (Mehrauli)
    add_park(rect_ring(qm_x, qm_z, 420, 420), "Qutub Minar Archaeological Park")
    add_road([(qm_x - 260, qm_z - 180), (qm_x + 260, qm_z - 180)], 14.0, "primary", "Mehrauli-Badarpur Road")
    add_road([(qm_x - 240, qm_z - 260), (qm_x - 240, qm_z + 260)], 12.0, "secondary", "Aurobindo Marg")
    for qx in range(int(qm_x) - 360, int(qm_x) + 380, 110):
        for qz in [int(qm_z) - 290, int(qm_z) + 280]:
            add_building(rect_ring(qx, qz, 48, 38), rng.uniform(9, 17), 0)

    # Lotus Temple (Kalkaji)
    add_park(rect_ring(lt_x, lt_z, 460, 420), "Lotus Temple Gardens")
    add_road([(lt_x - 290, lt_z - 190), (lt_x + 290, lt_z - 190)], 14.0, "primary", "Lotus Temple Road")
    for lx in range(int(lt_x) - 320, int(lt_x) + 360, 100):
        add_building(rect_ring(lx, lt_z + 270, 52, 42), rng.uniform(14, 28), 0)

    # AIIMS Flyover (real Ring Road elevated bridge!)
    add_road([(ai_x - 520, ai_z), (ai_x + 520, ai_z)], 18.0, "motorway", "Ring Road (AIIMS)")
    add_road([(ai_x, ai_z - 420), (ai_x, ai_z + 420)], 15.0, "primary", "Aurobindo Marg (AIIMS)")
    add_road([(ai_x - 380, ai_z + 18), (ai_x + 380, ai_z + 18)], 14.0, "motorway", "AIIMS Flyover", bridge=True)
    for ax in range(int(ai_x) - 420, int(ai_x) + 460, 120):
        for az in [int(ai_z) - 160, int(ai_z) + 180]:
            if abs(ax - ai_x) < 70:
                continue
            add_building(rect_ring(ax, az, 58, 48), rng.uniform(16, 38), 0)

    # DLF CyberHub (Gurugram — Zone 4 reflective blue-silver glass curtain walls!)
    add_road([(ch_x - 420, ch_z), (ch_x + 420, ch_z)], 18.0, "motorway", "NH-48 CyberCity Boulevard")
    add_road([(ch_x, ch_z - 420), (ch_x, ch_z + 420)], 14.0, "primary", "DLF Phase 2 CyberHub Road")
    for gx in [-260, -145, 145, 260]:
        for gz in [-260, -145, 145, 260]:
            h_tower = rng.uniform(62, 138)
            add_building(rect_ring(ch_x + gx, ch_z + gz, 68, 52), h_tower, 4, color="#6d92b3")
            add_building(rect_ring(ch_x + gx, ch_z + gz, 46, 36), h_tower + rng.uniform(12, 26), 4, color="#82a8c9")

    # ============================================================
    # 8. ELEVATED DMRC METRO VIADUCTS (Blue, Yellow & Rapid Metro)
    # ============================================================
    # Blue Line elevated viaduct running parallel to Barakhamba -> Mandi House -> Yamuna bank
    add_viaduct([(310, -28), (620, -30), (980, -38), (1380, -68), (1850, -120)], "blue", y=11.5)
    # Yellow/Violet spur along northern edge toward Old Delhi / Chandni Chowk
    add_viaduct([(180, -330), (540, -680), (1050, -1180), (1560, -1720), (2050, -2380)], "yellow", y=11.5)
    # Rapid Metro elevated loop around DLF CyberHub
    add_viaduct([(ch_x - 320, ch_z - 90), (ch_x + 320, ch_z - 90), (ch_x + 320, ch_z + 90), (ch_x - 320, ch_z + 90), (ch_x - 320, ch_z - 90)], "rapid", y=10.5)

    # Export all 500m x 500m chunk JSON tiles + manifest
    manifest = []
    for (kx, kz), payload in sorted(chunks.items()):
        payload["meta"] = {"cx": kx, "cz": kz, "size": CHUNK_SIZE}
        fname = f"chunk_{kx}_{kz}.json"
        with open(os.path.join(out_dir, fname), "w", encoding="utf-8") as f:
            json.dump(payload, f, separators=(",", ":"))
        manifest.append(
            {
                "cx": kx,
                "cz": kz,
                "file": fname,
                "bCount": len(payload["buildings"]),
                "rCount": len(payload["roads"]),
            }
        )

    with open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, separators=(",", ":"))

    total_b = sum(m["bCount"] for m in manifest)
    total_r = sum(m["rCount"] for m in manifest)
    print(f"Exported {len(manifest)} chunks ({total_b} buildings, {total_r} road segments) to {out_dir}")


def build_gis_chunks(
    buildings_path="pipeline/raw_buildings.geojson",
    roads_path="pipeline/raw_roads.geojson",
    landmarks_path="pipeline/landmarks_registry.json",
    ob_height_tif="pipeline/delhi_openbuildings_heights.tif",
    dem_tif="pipeline/delhi_dem_30m.tif",
    out_dir="public/chunks",
):
    import geopandas as gpd
    import numpy as np
    import rasterio
    from shapely.geometry import MultiPolygon, Polygon, shape

    os.makedirs(out_dir, exist_ok=True)
    h_src = rasterio.open(ob_height_tif) if os.path.exists(ob_height_tif) else None
    dem_src = rasterio.open(dem_tif) if os.path.exists(dem_tif) else None

    def sample_raster(src, lon: float, lat: float, fallback: float) -> float:
        if src is None:
            return fallback
        try:
            val = next(src.sample([(lon, lat)]))[0]
            return float(val) if np.isfinite(val) and val > 0.5 else fallback
        except Exception:
            return fallback

    exclusions = []
    if os.path.exists(landmarks_path):
        with open(landmarks_path, "r", encoding="utf-8") as f:
            for lm in json.load(f):
                exclusions.append(shape(lm["exclusion_geojson"]))

    chunks: dict[tuple[int, int], dict[str, Any]] = defaultdict(
        lambda: {"buildings": [], "roads": [], "parks": [], "water": [], "viaducts": [], "meta": {}}
    )

    gdf_b = gpd.read_file(buildings_path)
    for _, row in gdf_b.iterrows():
        geom = row.geometry
        if geom is None or geom.is_empty:
            continue
        if any(geom.intersects(ex) for ex in exclusions):
            continue
        polys = list(geom.geoms) if isinstance(geom, MultiPolygon) else [geom]
        for poly in polys:
            if not isinstance(poly, Polygon) or poly.area < 1e-10:
                continue
            c_lon, c_lat = poly.centroid.x, poly.centroid.y
            cx_m, cz_m = latlon_to_enu(c_lon, c_lat)
            chunk_key = (int(math.floor(cx_m / CHUNK_SIZE)), int(math.floor(cz_m / CHUNK_SIZE)))
            h = row.get("est_height")
            if h is None or not np.isfinite(h) or h < 2.5:
                h = sample_raster(h_src, c_lon, c_lat, fallback=10.5)
            h = round(float(np.clip(h, 3.0, 220.0)), 2)
            ground_y = round(sample_raster(dem_src, c_lon, c_lat, ORIGIN_ELEV) - ORIGIN_ELEV, 2)
            ext = [list(latlon_to_enu(x, y)) for x, y in poly.exterior.coords[:-1]]
            holes = [[list(latlon_to_enu(x, y)) for x, y in r.coords[:-1]] for r in poly.interiors]
            chunks[chunk_key]["buildings"].append(
                {
                    "id": str(row.get("id", "")),
                    "ext": ensure_ccw(ext),
                    "holes": [ensure_cw_hole(hl) for hl in holes],
                    "h": h,
                    "y0": ground_y,
                    "zone": classify_zone(c_lon, c_lat, h),
                    "color": row.get("facade_color") or None,
                    "facades": {},
                }
            )

    gdf_r = gpd.read_file(roads_path)
    for _, row in gdf_r.iterrows():
        geom = row.geometry
        if geom is None or geom.geom_type != "LineString":
            continue
        coords = list(geom.coords)
        mid_lon, mid_lat = coords[len(coords) // 2][:2]
        mx, mz = latlon_to_enu(mid_lon, mid_lat)
        chunk_key = (int(math.floor(mx / CHUNK_SIZE)), int(math.floor(mz / CHUNK_SIZE)))
        r_class = row.get("road_class") or "residential"
        flags = str(row.get("road_flags") or "")
        is_bridge = "is_bridge" in flags
        pts = []
        for lon, lat in [c[:2] for c in coords]:
            px, pz = latlon_to_enu(lon, lat)
            gy = round(sample_raster(dem_src, lon, lat, ORIGIN_ELEV) - ORIGIN_ELEV, 2)
            pts.append([px, gy + (6.5 if is_bridge else 0.05), pz])
        chunks[chunk_key]["roads"].append(
            {
                "pts": pts,
                "w": ROAD_WIDTHS.get(r_class, 6.5),
                "cls": r_class,
                "bridge": is_bridge,
                "name": row.get("road_name") or "",
            }
        )

    manifest = []
    for (kx, kz), payload in sorted(chunks.items()):
        payload["meta"] = {"cx": kx, "cz": kz, "size": CHUNK_SIZE}
        fname = f"chunk_{kx}_{kz}.json"
        with open(os.path.join(out_dir, fname), "w", encoding="utf-8") as f:
            json.dump(payload, f, separators=(",", ":"))
        manifest.append({"cx": kx, "cz": kz, "file": fname, "bCount": len(payload["buildings"])})

    with open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, separators=(",", ":"))
    print(f"Exported {len(manifest)} GIS chunks to {out_dir}")


def main():
    parser = argparse.ArgumentParser(description="Delhi NCR height fusion & 500m chunk slicer")
    parser.add_argument("--mock-cp", action="store_true", help="Generate Core Delhi NCR showcase chunks locally")
    parser.add_argument("--out-dir", default="public/chunks")
    parser.add_argument("--landmarks", default="pipeline/landmarks_registry.json")
    args = parser.parse_args()

    if args.mock_cp:
        build_mock_delhi_ncr(args.out_dir, args.landmarks)
    else:
        build_gis_chunks(landmarks_path=args.landmarks, out_dir=args.out_dir)


if __name__ == "__main__":
    main()
