"""Rebuild `blender_three_rings_astrolabe.mp4` for V11 inside Blender 5.2.2 LTS:
- PURE sapphire-blue & diamond-white crystal cluster (ZERO red/purple/pink!)
- 3 champagne-gold & pearl-silver astrolabe outer gimbal rings UNCHANGED
- COMPLETELY REMOVED the 6 chunky cone light-beam pillars that got Freestyle-outlined!
- Floating diamond sparkles excluded from Freestyle so ink only outlines the crystal & rings cleanly.
- Exports 1 preview frame (`out/v11_crystal_check.png`) AND full 240-frame MP4 when `RENDER_FULL=True`,
  and ALWAYS restores the user's original Blender scene (`ORIG_SCENE`) in a `finally:` block!
"""

import bpy, bmesh, math, os, shutil, tempfile
from mathutils import Vector

STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP_DIR = os.path.join(tempfile.gettempdir(), "glass_sky_b3d")
os.makedirs(TMP_DIR, exist_ok=True)
SKY_STARRY_SRC = os.path.join(STUDIO, "public", "assets", "gen", "bg_starry_glass_observatory.jpg")
SKY_STARRY = os.path.join(TMP_DIR, "v11_env_sky_starry.jpg")
shutil.copy2(SKY_STARRY_SRC, SKY_STARRY)

OUT_CHECK_TMP = os.path.join(TMP_DIR, "v11_crystal_check.png")
OUT_MP4_TMP = os.path.join(TMP_DIR, "v11_blender_three_rings_astrolabe.mp4")
OUT_CHECK = os.path.join(STUDIO, "out", "v11_crystal_check.png")
OUT_MP4 = os.path.join(STUDIO, "public", "assets", "gen", "blender_three_rings_astrolabe.mp4")

ORIG_SCENE = bpy.context.window.scene
SCENE_NAME = "GlassSky_CrystalRings3D_V11"
RENDER_FULL = globals().get("RENDER_FULL", False)


def setup_bloom(scene, threshold=1.35, strength=0.42, size=8):
    ng = bpy.data.node_groups.new(scene.name + "_Comp", "CompositorNodeTree")
    scene.compositing_node_group = ng
    ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = ng.nodes.new("CompositorNodeRLayers")
    gl = ng.nodes.new("CompositorNodeGlare")
    out = ng.nodes.new("NodeGroupOutput")
    for opt in ("FOG_GLOW", "Fog Glow", "BLOOM", "Bloom"):
        try:
            gl.inputs["Type"].default_value = opt
            break
        except Exception:
            pass
    try:
        gl.inputs["Quality"].default_value = "HIGH"
    except Exception:
        pass
    gl.inputs["Threshold"].default_value = threshold
    gl.inputs["Strength"].default_value = strength
    if "Size" in gl.inputs:
        try:
            gl.inputs["Size"].default_value = size
        except Exception:
            pass
    ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
    ng.links.new(gl.outputs["Image"], out.inputs[0])


def setup_world_cg(scene, img_path, sat=1.14, val=0.92, strength=0.86, pan_end=(0.08, 0.06)):
    world = bpy.data.worlds.new(scene.name + "_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    w_out = nt.nodes.new("ShaderNodeOutputWorld")
    w_bg = nt.nodes.new("ShaderNodeBackground")
    w_bg.inputs["Strength"].default_value = strength
    w_tex = nt.nodes.new("ShaderNodeTexImage")
    w_tex.image = bpy.data.images.load(img_path, check_existing=True)
    w_tex.extension = "EXTEND"
    w_tc = nt.nodes.new("ShaderNodeTexCoord")
    w_map = nt.nodes.new("ShaderNodeMapping")
    w_map.inputs["Scale"].default_value = (0.86, 0.86, 1.0)
    w_hsv = nt.nodes.new("ShaderNodeHueSaturation")
    w_hsv.inputs["Saturation"].default_value = sat
    w_hsv.inputs["Value"].default_value = val
    nt.links.new(w_tc.outputs["Window"], w_map.inputs["Vector"])
    nt.links.new(w_map.outputs["Vector"], w_tex.inputs["Vector"])
    nt.links.new(w_tex.outputs["Color"], w_hsv.inputs["Color"])
    nt.links.new(w_hsv.outputs["Color"], w_bg.inputs["Color"])
    nt.links.new(w_bg.outputs["Background"], w_out.inputs["Surface"])
    w_map.inputs["Location"].default_value = (0.02, 0.02, 0.0)
    w_map.inputs["Location"].keyframe_insert("default_value", frame=1)
    w_map.inputs["Location"].default_value = (pan_end[0], pan_end[1], 0.0)
    w_map.inputs["Location"].keyframe_insert("default_value", frame=240)


def make_cel_mat(name, c_sh, c_mid, c_hi, rim_col=(0.22, 0.38, 0.52, 1.0), emit_str=0.92):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfDiffuse")
    bsdf.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.26
    ramp.color_ramp.elements[0].color = c_sh
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = c_hi
    em = ramp.color_ramp.elements.new(0.48)
    em.color = c_mid
    nt.links.new(bsdf.outputs["BSDF"], s2rgb.inputs["Shader"])
    nt.links.new(s2rgb.outputs["Color"], ramp.inputs["Fac"])

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.28
    mr = nt.nodes.new("ShaderNodeMix")
    mr.data_type = "RGBA"
    mr.blend_type = "ADD"
    mr.inputs[7].default_value = rim_col
    nt.links.new(lw.outputs["Facing"], mr.inputs["Factor"])
    nt.links.new(ramp.outputs["Color"], mr.inputs[6])

    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Strength"].default_value = emit_str
    nt.links.new(mr.outputs[2], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_emit_mat(name, col, strength=2.6, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = col
    em.inputs["Strength"].default_value = strength
    if alpha < 0.99:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mx = nt.nodes.new("ShaderNodeMixShader")
        mx.inputs["Fac"].default_value = alpha
        nt.links.new(tr.outputs["BSDF"], mx.inputs[1])
        nt.links.new(em.outputs["Emission"], mx.inputs[2])
        nt.links.new(mx.outputs["Shader"], out.inputs["Surface"])
        if hasattr(mat, "surface_render_method"):
            try:
                mat.surface_render_method = "BLENDED"
            except Exception:
                pass
    else:
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_dichroic_glass_mat(name, c_deep, c_mid, c_hi, rim_col, trans_col, rim_str=2.9, opacity=0.58):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (1, 1, 1, 1)
    bsdf.inputs["Roughness"].default_value = 0.08
    s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.16
    ramp.color_ramp.elements[0].color = c_deep
    ramp.color_ramp.elements[1].position = 0.82
    ramp.color_ramp.elements[1].color = c_hi
    em = ramp.color_ramp.elements.new(0.48)
    em.color = c_mid
    nt.links.new(bsdf.outputs["BSDF"], s2rgb.inputs["Shader"])
    nt.links.new(s2rgb.outputs["Color"], ramp.inputs["Fac"])

    emit_b = nt.nodes.new("ShaderNodeEmission")
    emit_b.inputs["Strength"].default_value = 1.02
    nt.links.new(ramp.outputs["Color"], emit_b.inputs["Color"])

    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    tr.inputs["Color"].default_value = trans_col

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.30
    fr = nt.nodes.new("ShaderNodeValToRGB")
    fr.color_ramp.elements[0].position = 0.50
    fr.color_ramp.elements[0].color = (0, 0, 0, 1)
    fr.color_ramp.elements[1].position = 0.86
    fr.color_ramp.elements[1].color = (0.88, 0.88, 0.88, 1)
    nt.links.new(lw.outputs["Fresnel"], fr.inputs["Fac"])

    emit_r = nt.nodes.new("ShaderNodeEmission")
    emit_r.inputs["Color"].default_value = rim_col
    emit_r.inputs["Strength"].default_value = rim_str

    m1 = nt.nodes.new("ShaderNodeMixShader")
    m1.inputs["Fac"].default_value = opacity
    nt.links.new(tr.outputs["BSDF"], m1.inputs[1])
    nt.links.new(emit_b.outputs["Emission"], m1.inputs[2])

    m2 = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fr.outputs["Color"], m2.inputs["Fac"])
    nt.links.new(m1.outputs["Shader"], m2.inputs[1])
    nt.links.new(emit_r.outputs["Emission"], m2.inputs[2])
    nt.links.new(m2.outputs["Shader"], out.inputs["Surface"])
    if hasattr(mat, "surface_render_method"):
        try:
            mat.surface_render_method = "BLENDED"
        except Exception:
            pass
    return mat


def create_crystal_spire(col, name, radius, half_h, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name + "_M")
    bm = bmesh.new()
    v_top = bm.verts.new((0, 0, half_h))
    v_bot = bm.verts.new((0, 0, -half_h * 0.92))
    ru, rl = [], []
    for i in range(6):
        a = (i / 6.0) * math.pi * 2.0
        rv = radius * (1.0 + 0.08 * math.sin(i * 2.1))
        ru.append(bm.verts.new((math.cos(a) * rv * 0.92, math.sin(a) * rv * 0.92, half_h * 0.36)))
        rl.append(bm.verts.new((math.cos(a + 0.06) * rv * 0.72, math.sin(a + 0.06) * rv * 0.72, -half_h * 0.34)))
    for i in range(6):
        ni = (i + 1) % 6
        bm.faces.new([v_top, ru[i], ru[ni]])
        bm.faces.new([ru[i], rl[i], rl[ni], ru[ni]])
        bm.faces.new([rl[i], v_bot, rl[ni]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    bev = obj.modifiers.new("Bev", "BEVEL")
    bev.width = radius * 0.045
    bev.segments = 1
    bev.limit_method = "ANGLE"
    return obj


try:
    if SCENE_NAME in bpy.data.scenes:
        bpy.data.scenes.remove(bpy.data.scenes[SCENE_NAME], do_unlink=True)
    sc = bpy.data.scenes.new(SCENE_NAME)
    bpy.context.window.scene = sc

    try:
        sc.render.engine = "BLENDER_EEVEE_NEXT"
    except TypeError:
        sc.render.engine = "BLENDER_EEVEE"

    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1080
    sc.render.resolution_percentage = 100
    sc.render.fps = 30
    sc.frame_start = 1
    sc.frame_end = 240
    if hasattr(sc, "eevee"):
        if hasattr(sc.eevee, "taa_render_samples"):
            sc.eevee.taa_render_samples = 16
        elif hasattr(sc.eevee, "samples"):
            sc.eevee.samples = 16
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.04

    col_ink = bpy.data.collections.new("V11_CrystalInk")
    col_no_ink = bpy.data.collections.new("V11_NoFreestyle")
    sc.collection.children.link(col_ink)
    sc.collection.children.link(col_no_ink)

    sc.render.use_freestyle = True
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    vl.freestyle_settings.crease_angle = math.radians(135)
    while len(vl.freestyle_settings.linesets) > 0:
        vl.freestyle_settings.linesets.remove(vl.freestyle_settings.linesets[0])
    ls = vl.freestyle_settings.linesets.new("AnimeInk")
    ls.select_silhouette = True
    ls.select_crease = True
    ls.select_border = True
    ls.select_by_collection = True
    ls.collection = col_ink
    ls.collection_negation = "INCLUSIVE"
    ls.linestyle.color = (0.04, 0.14, 0.36)
    ls.linestyle.thickness = 1.55
    ls.linestyle.alpha = 0.92

    setup_bloom(sc, threshold=1.35, strength=0.42, size=8)
    setup_world_cg(sc, SKY_STARRY, sat=1.14, val=0.92, strength=0.86, pan_end=(0.08, 0.06))

    # Lights: warm champagne key for gold rings + crisp aqua & diamond-white lights for crystal (NO purple!)
    for ln, lp, lc, le in [
        ("CK1", (6, -5, 7), (1.0, 0.94, 0.82), 440),
        ("CK2", (-6, 5, 5), (0.40, 0.86, 1.0), 420),
        ("CK3", (0, -6, -5), (0.85, 0.95, 1.0), 300),
    ]:
        ld = bpy.data.lights.new(ln, "AREA")
        ld.energy = le
        ld.color = lc
        ld.size = 4.5
        lo = bpy.data.objects.new(ln, ld)
        sc.collection.objects.link(lo)
        lo.location = lp
        lo.rotation_euler = (Vector((0, 0, 0)) - Vector(lp)).to_track_quat("-Z", "Y").to_euler()

    # PURE BLUE & WHITE CRYSTAL MATERIALS (ZERO red/rose/amethyst/purple!)
    m_gl_sapphire = make_dichroic_glass_mat(
        "V11_GlassSapphire",
        (0.03, 0.16, 0.56, 1),
        (0.14, 0.58, 0.98, 1),
        (0.88, 0.98, 1.0, 1),
        (0.82, 0.97, 1.0, 1),
        (0.54, 0.88, 1.0, 1),
        3.0,
        0.56,
    )
    m_gl_azure = make_dichroic_glass_mat(
        "V11_GlassAzureIce",
        (0.08, 0.36, 0.82, 1),
        (0.40, 0.82, 1.0, 1),
        (0.96, 0.99, 1.0, 1),
        (0.92, 0.98, 1.0, 1),
        (0.72, 0.94, 1.0, 1),
        3.1,
        0.54,
    )
    m_gl_white = make_dichroic_glass_mat(
        "V11_GlassDiamondWhite",
        (0.32, 0.62, 0.94, 1),
        (0.80, 0.94, 1.0, 1),
        (1.0, 1.0, 1.0, 1),
        (1.0, 1.0, 1.0, 1),
        (0.88, 0.97, 1.0, 1),
        3.2,
        0.58,
    )
    m_core = make_emit_mat("V11_IceCore", (0.86, 0.97, 1.0, 1.0), 5.6, 1.0)

    # 3 Outer Astrolabe Rings — UNCHANGED Champagne-Gold & Pearl-Silver!
    m_gold_ring = make_cel_mat("V11_ChampagneGold", (0.46, 0.28, 0.08, 1), (0.88, 0.66, 0.24, 1), (1.0, 0.94, 0.72, 1), (0.42, 0.34, 0.14, 1), 0.94)
    m_silver_ring = make_cel_mat("V11_PearlSilver", (0.16, 0.24, 0.44, 1), (0.64, 0.74, 0.88, 1), (0.98, 0.99, 1.0, 1), (0.24, 0.34, 0.48, 1), 0.92)
    m_fil_gold = make_emit_mat("V11_GoldFiligree", (1.0, 0.84, 0.46, 1.0), 2.2, 0.92)
    m_fil_cyan = make_emit_mat("V11_CyanFiligree", (0.56, 0.94, 1.0, 1.0), 2.2, 0.92)
    m_sp_gold = make_emit_mat("V11_SparkGold", (1.0, 0.90, 0.58, 1.0), 4.0, 0.94)
    m_sp_white = make_emit_mat("V11_SparkWhite", (0.94, 0.98, 1.0, 1.0), 4.2, 0.96)

    c_root = bpy.data.objects.new("V11_CrystalRoot", None)
    sc.collection.objects.link(c_root)
    create_crystal_spire(col_ink, "MainSpire", 0.84, 2.38, m_gl_sapphire).parent = c_root
    create_crystal_spire(col_no_ink, "HeartCore", 0.30, 1.25, m_core).parent = c_root

    shard_mats = [m_gl_white, m_gl_azure, m_gl_sapphire, m_gl_white, m_gl_azure, m_gl_sapphire, m_gl_white, m_gl_azure]
    for s_i, (sr, sh, sloc, srot) in enumerate([
        (0.44, 1.42, (0.60, 0.28, -0.35), (0.28, 0.42, 0.3)),
        (0.40, 1.30, (-0.56, 0.32, -0.25), (-0.25, -0.46, 0.8)),
        (0.36, 1.20, (0.22, -0.58, -0.40), (-0.42, 0.22, 1.4)),
        (0.34, 1.14, (-0.36, -0.48, 0.28), (0.36, -0.38, 2.1)),
        (0.30, 0.98, (0.64, -0.26, 0.42), (-0.32, 0.54, 2.8)),
        (0.28, 0.90, (-0.24, 0.62, 0.46), (0.48, -0.24, 3.6)),
        (0.20, 0.72, (1.22, 0.38, 1.22), (0.22, 0.48, 0.5)),
        (0.18, 0.66, (-1.18, -0.44, -1.12), (-0.35, -0.42, 1.2)),
    ]):
        create_crystal_spire(col_ink, f"V11_Sat_{s_i}", sr, sh, shard_mats[s_i], sloc, srot).parent = c_root

    # NOTE: 6 volumetric cone pillars COMPLETELY REMOVED per V11 Directive 1!

    def link_only(obj, target_col):
        for c in list(obj.users_collection):
            c.objects.unlink(obj)
        target_col.objects.link(obj)

    # 3 Celestial Champagne-Gold & Pearl-Silver Astrolabe Gimbal Rings (UNCHANGED!)
    r_roots = []
    for idx, (r_maj, r_min, init_r, band_m, fil_m, node_m) in enumerate([
        (3.0, 0.088, (math.radians(66), math.radians(18), 0), m_gold_ring, m_fil_gold, m_sp_gold),
        (3.85, 0.076, (math.radians(-58), math.radians(36), math.radians(45)), m_silver_ring, m_fil_cyan, m_sp_white),
        (4.65, 0.068, (math.radians(24), math.radians(-68), math.radians(110)), m_gold_ring, m_fil_gold, m_sp_gold),
    ]):
        rr = bpy.data.objects.new(f"V11_GR_{idx}", None)
        sc.collection.objects.link(rr)
        rr.rotation_euler = init_r
        r_roots.append((rr, init_r, idx))

        bpy.ops.mesh.primitive_torus_add(major_radius=r_maj, minor_radius=r_min, major_segments=96, minor_segments=14)
        t1 = bpy.context.active_object
        link_only(t1, col_ink)
        t1.parent = rr
        t1.scale = (1.0, 1.0, 0.44)
        t1.data.materials.append(band_m)

        for z_off in (-0.13, 0.13):
            bpy.ops.mesh.primitive_torus_add(major_radius=r_maj + (0.14 if z_off > 0 else -0.14), minor_radius=0.022, major_segments=96, minor_segments=8, location=(0, 0, z_off))
            tf = bpy.context.active_object
            link_only(tf, col_ink)
            tf.parent = rr
            tf.data.materials.append(fil_m)

        for k in range(12):
            a = (k / 12.0) * math.pi * 2.0
            tx, ty = math.cos(a) * (r_maj + 0.16), math.sin(a) * (r_maj + 0.16)
            if k % 3 == 0:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.13, location=(tx, ty, 0))
                nd = bpy.context.active_object
                link_only(nd, col_no_ink)
                nd.scale = (0.7, 0.7, 1.7)
                nd.parent = rr
                nd.data.materials.append(node_m)
            else:
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(tx, ty, 0))
                tk = bpy.context.active_object
                link_only(tk, col_ink)
                tk.scale = (0.19, 0.034, 0.046)
                tk.rotation_euler = (0, 0, a)
                tk.parent = rr
                tk.data.materials.append(fil_m)

    # Floating luminous diamond motes (excluded from Freestyle!)
    m_root = bpy.data.objects.new("V11_MoteRoot", None)
    sc.collection.objects.link(m_root)
    for i in range(44):
        phi = math.acos(1.0 - 2.0 * (i + 0.5) / 44.0)
        th = i * 2.39996
        rad = 2.5 + (i % 6) * 0.65
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=1,
            radius=0.052 + (i % 3) * 0.022,
            location=(rad * math.sin(phi) * math.cos(th), rad * math.sin(phi) * math.sin(th), rad * math.cos(phi) * 0.82),
        )
        sp = bpy.context.active_object
        link_only(sp, col_no_ink)
        sp.scale = (0.5, 0.5, 1.9)
        sp.parent = m_root
        sp.data.materials.append([m_sp_gold, m_fil_cyan, m_sp_white][i % 3])

    cam_d = bpy.data.cameras.new("CrysCam11")
    cam_d.lens = 40.0
    cam_o = bpy.data.objects.new("CrysCam11", cam_d)
    sc.collection.objects.link(cam_o)
    sc.camera = cam_o
    ct = bpy.data.objects.new("CrysTgt11", None)
    sc.collection.objects.link(ct)
    ttc = cam_o.constraints.new("TRACK_TO")
    ttc.target = ct
    ttc.track_axis = "TRACK_NEGATIVE_Z"
    ttc.up_axis = "UP_Y"

    for f in range(1, 241, 8):
        u = (f - 1) / 239.0
        c_root.rotation_euler = (math.sin(u * math.pi * 2) * 0.14, math.cos(u * math.pi * 2) * 0.12, u * math.pi * 1.8)
        c_root.location = (0, 0, math.sin(u * math.pi * 2.5) * 0.22)
        c_root.keyframe_insert("rotation_euler", frame=f)
        c_root.keyframe_insert("location", frame=f)
        for rr, (rx, ry, rz), idx in r_roots:
            ds = 1.0 if idx % 2 == 0 else -1.0
            rr.rotation_euler = (
                rx + math.sin(u * math.pi * 2 + idx) * 0.35,
                ry + u * math.pi * 0.85 * ds,
                rz + u * math.pi * (1.2 + idx * 0.45) * ds,
            )
            rr.keyframe_insert("rotation_euler", frame=f)
        m_root.rotation_euler = (0, 0, -u * math.pi * 0.65)
        m_root.keyframe_insert("rotation_euler", frame=f)
        ang = -math.pi * 0.5 + (u - 0.5) * math.radians(66)
        dist = 14.2 - u * 2.2
        cam_o.location = (math.cos(ang) * dist, math.sin(ang) * dist, 2.2 - u * 1.2 + math.sin(u * math.pi) * 0.8)
        cam_o.keyframe_insert("location", frame=f)
        cam_d.lens = 38.0 + u * 6.5
        cam_d.keyframe_insert("lens", frame=f)

    # Always render preview frame 120 to ASCII temp path
    sc.frame_set(120)
    sc.render.image_settings.media_type = "IMAGE"
    sc.render.image_settings.file_format = "PNG"
    sc.render.filepath = OUT_CHECK_TMP
    bpy.ops.render.render(write_still=True)
    print("V11_CRYSTAL_PREVIEW_DONE:", OUT_CHECK_TMP, os.path.getsize(OUT_CHECK_TMP))

    if RENDER_FULL:
        sc.render.image_settings.media_type = "VIDEO"
        sc.render.ffmpeg.format = "MPEG4"
        sc.render.ffmpeg.codec = "H264"
        sc.render.ffmpeg.constant_rate_factor = "HIGH"
        sc.render.ffmpeg.ffmpeg_preset = "GOOD"
        sc.render.filepath = OUT_MP4_TMP
        bpy.ops.render.render(animation=True)
        print("V11_CRYSTAL_MP4_DONE:", OUT_MP4_TMP, os.path.getsize(OUT_MP4_TMP))
finally:
    bpy.context.window.scene = ORIG_SCENE
    if SCENE_NAME in bpy.data.scenes:
        bpy.data.scenes.remove(bpy.data.scenes[SCENE_NAME], do_unlink=True)
    print("RESTORED_SCENE:", bpy.context.window.scene.name)
