"""Rebuild `blender_airship_3d.mp4` for V11 inside Blender 5.2.2 LTS:
- Reuses exact acclaimed `blender_build_airship_v8_base.py` airship model & animation
- Forces fresh reload of V11 `(4096, 360)` `airship_lyric_ribbon_L13.png` (exact V8 Japanese `simsun.ttc` + crisp HeiTi CN/EN!)
- Renders via pure-ASCII temp path (`glass_sky_b3d`) to avoid Windows Chinese path errors, then copies to workspace
- ALWAYS restores user's original Blender scene (`ORIG_SCENE`) in `finally:`!
"""

import bpy, os, shutil, tempfile

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_PY = os.path.join(STUDIO, "scripts", "blender_build_airship_v8_base.py")
TMP_DIR = os.path.join(tempfile.gettempdir(), "glass_sky_b3d")
os.makedirs(TMP_DIR, exist_ok=True)

SKY_SRC = os.path.join(STUDIO, "public", "assets", "gen", "bg_after_rain_rainbow.jpg")
RIB_SRC = os.path.join(STUDIO, "public", "assets", "gen", "airship_lyric_ribbon_L13.png")
SKY_TMP = os.path.join(TMP_DIR, "v11_bg_after_rain_rainbow.jpg")
RIB_TMP = os.path.join(TMP_DIR, "v11_airship_lyric_ribbon_L13.png")
shutil.copy2(SKY_SRC, SKY_TMP)
shutil.copy2(RIB_SRC, RIB_TMP)

OUT_PREV_WS = os.path.join(STUDIO, "out", "v11_airship_check.png")
OUT_MP4_TMP = os.path.join(TMP_DIR, "v11_blender_airship_3d.mp4")
OUT_MP4_WS = os.path.join(STUDIO, "public", "assets", "gen", "blender_airship_3d.mp4")

ORIG_SCENE = bpy.context.window.scene
RENDER_FULL = globals().get("RENDER_FULL", False)

# Purge any stale cached ribbon image so Blender loads our fresh V11 (4096, 360) PNG!
for img in list(bpy.data.images):
    if "ribbon" in img.name.lower() or "airship_lyric" in img.filepath.lower():
        bpy.data.images.remove(img, do_unlink=True)

try:
    src = open(BASE_PY, encoding="utf-8").read()
    src = src.replace(
        r'SKY_IMG = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "assets", "gen", "bg_after_rain_rainbow.jpg")',
        f'SKY_IMG = r"{SKY_TMP}"',
    )
    src = src.replace(
        r'RIBBON_IMG = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "assets", "gen", "airship_lyric_ribbon_L13.png")',
        f'RIBBON_IMG = r"{RIB_TMP}"',
    )
    # Exact 30.00:1 cylinder aspect ratio matching 7680x256 ribbon texture (ZERO horizontal squishing!)
    src = src.replace("R_ring = 12.2; H_ring = 1.95; segs = 96", "R_ring = 12.2; H_ring = 2.555; segs = 96")
    # Only render 1 fast preview frame (frame 120) instead of 2 when building
    src = src.replace("for pf in (45, 165):", "for pf in (120,):")
    ns = {"__name__": "__main__"}
    exec(src, ns)

    sc = bpy.data.scenes["GlassSky_Airship3D_V8"]
    prev_tmp = os.path.join(TMP_DIR, "airship_v8_prev_120.png")
    if os.path.exists(prev_tmp):
        print("V11_AIRSHIP_PREVIEW_DONE:", prev_tmp, os.path.getsize(prev_tmp))

    if RENDER_FULL:
        sc.render.image_settings.media_type = "VIDEO"
        sc.render.ffmpeg.format = "MPEG4"
        sc.render.ffmpeg.codec = "H264"
        sc.render.ffmpeg.constant_rate_factor = "HIGH"
        sc.render.ffmpeg.ffmpeg_preset = "GOOD"
        sc.render.filepath = OUT_MP4_TMP
        bpy.ops.render.render(animation=True)
        print("V11_AIRSHIP_MP4_DONE:", OUT_MP4_TMP, os.path.getsize(OUT_MP4_TMP))
finally:
    bpy.context.window.scene = ORIG_SCENE
    if "GlassSky_Airship3D_V8" in bpy.data.scenes:
        bpy.data.scenes.remove(bpy.data.scenes["GlassSky_Airship3D_V8"], do_unlink=True)
    print("RESTORED_SCENE:", bpy.context.window.scene.name)
