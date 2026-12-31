"""Stages 6-10: Headless Blender 4.x Delhi NCR city scene builder & Cycles renderer.

Run:
  blender --background --python-exit-code 1 \
    --python scripts/05_build_scene.py -- --config config/delhi_ncr.json --out delhi_ncr.blend
"""
import argparse
import hashlib
import json
import math
import sys

import bmesh
import bpy


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    ap.add_argument("--out", default="delhi_ncr.blend")
    ap.add_argument("--render-only", action="store_true")
    ap.add_argument("--res", default="1280x720")
    return ap.parse_args(argv)


def get_or_make_col(name: str):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def det_hash(s: str) -> float:
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16) / 0xFFFFFFFF


def make_mat(name: str, rgba, rough: float = 0.82, bevel: float = 0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    if bevel > 0:
        bnode = nt.nodes.new("ShaderNodeBevel")
        bnode.inputs["Radius"].default_value = bevel
        nt.links.new(bnode.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def build_buildings(records, col_inner, col_outer, mat_city, mat_tile, mat_stone, landmarks):
    bm_in, bm_out, bm_roof = bmesh.new(), bmesh.new(), bmesh.new()
    for r in records:
        if r.get("name") in landmarks:
            continue  # Excluded for dedicated hero sandstone/marble monument meshes
        bm = bm_in if r["zone"] == "inner" else bm_out
        pts = r["coords"][:-1] if r["coords"][0] == r["coords"][-1] else r["coords"]
        if len(pts) < 3:
            continue
        base_verts = [bm.verts.new((x, y, 0.0)) for x, y in pts]
        try:
            f = bm.faces.new(base_verts)
            res = bmesh.ops.extrude_face_region(bm, geom=[f])
            top_v = [e for e in res["geom"] if isinstance(e, bmesh.types.BMVert)]
            bmesh.ops.translate(bm, verts=top_v, vec=(0.0, 0.0, r["height"]))
        except ValueError:
            continue

        # Add deterministic pitched terracotta roofs on ~38% of low-rise inner buildings
        if r["zone"] == "inner" and r["height"] <= 16.0 and det_hash(r["id"]) < 0.38:
            z0 = r["height"]
            cx = sum(p[0] for p in pts) / len(pts)
            cy = sum(p[1] for p in pts) / len(pts)
            apex = bm_roof.verts.new((cx, cy, z0 + 2.2))
            ring = [bm_roof.verts.new((x, y, z0)) for x, y in pts]
            for i in range(len(ring)):
                try:
                    bm_roof.faces.new((ring[i], ring[(i + 1) % len(ring)], apex))
                except ValueError:
                    pass

    for bm, name, col, mat in [
        (bm_in, "Buildings_Inner_LOD2", col_inner, mat_city),
        (bm_out, "Buildings_Outer_LOD1", col_outer, mat_city),
        (bm_roof, "Pitched_Roofs_Terracotta", col_inner, mat_tile),
    ]:
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        obj.data.materials.append(mat)
        col.objects.link(obj)


def setup_lighting_and_cam(cfg: dict):
    sun_d = bpy.data.lights.new("Sun_Delhi", type="SUN")
    sun_d.energy = 4.2
    sun = bpy.data.objects.new("Sun_Delhi", sun_d)
    elev = math.radians(cfg["sun"]["elevation_deg"])
    azim = math.radians(cfg["sun"]["azimuth_deg"])
    sun.rotation_euler = (math.pi / 2.0 - elev, 0.0, azim)
    bpy.context.scene.collection.objects.link(sun)

    hero = cfg["cameras"]["hero_aerial"]
    cam_d = bpy.data.cameras.new("Hero_Camera")
    cam_d.lens = hero["lens"]
    cam = bpy.data.objects.new("Hero_Camera", cam_d)
    cam.location = hero["loc"]
    bpy.context.scene.collection.objects.link(cam)
    bpy.context.scene.camera = cam


def main():
    args = parse_args()
    cfg = json.load(open(args.config))
    if not args.render_only:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        col_in = get_or_make_col("Inner_Zone")
        col_out = get_or_make_col("Outer_City")
        mat_city = make_mat("Delhi_Plaster", (0.86, 0.82, 0.76, 1.0), rough=0.86, bevel=0.06)
        mat_tile = make_mat("Clay_Roof_Tiles", (0.64, 0.27, 0.17, 1.0), rough=0.78)
        mat_stone = make_mat("Red_Sandstone", (0.58, 0.25, 0.18, 1.0), rough=0.80)
        records = json.load(open("data/processed/buildings_local.json"))
        build_buildings(
            records,
            col_in,
            col_out,
            mat_city,
            mat_tile,
            mat_stone,
            set(cfg["landmarks_exclude_generic"]),
        )
        setup_lighting_and_cam(cfg)
        bpy.ops.wm.save_as_mainfile(filepath=args.out)

    w, h = map(int, args.res.split("x"))
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = 128 if w >= 3840 else 32
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = f"renders/{'final' if w >= 3840 else 'test'}/delhi_hero.png"
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
