import bpy, bmesh, math, os, tempfile
from mathutils import Vector

ORIG_SCENE = bpy.context.window.scene.name
SCENE_NAME = "GlassSky_Airship3D_V8"
SKY_IMG = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "assets", "gen", "bg_after_rain_rainbow.jpg")
RIBBON_IMG = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "assets", "gen", "airship_lyric_ribbon_L13.png")
OUT_DIR = os.path.join(tempfile.gettempdir(), "glass_sky_b3d")
os.makedirs(OUT_DIR, exist_ok=True)

if SCENE_NAME in bpy.data.scenes:
    bpy.data.scenes.remove(bpy.data.scenes[SCENE_NAME], do_unlink=True)

sc = bpy.data.scenes.new(SCENE_NAME)
bpy.context.window.scene = sc

try:
    sc.render.engine = 'BLENDER_EEVEE_NEXT'
except TypeError:
    sc.render.engine = 'BLENDER_EEVEE'

sc.render.resolution_x = 1920
sc.render.resolution_y = 1080
sc.render.resolution_percentage = 100
sc.render.fps = 30
sc.frame_start = 1
sc.frame_end = 240
sc.view_settings.view_transform = 'Standard'
sc.view_settings.look = 'None'

# Mist atmospheric perspective
sc.view_layers[0].use_pass_mist = True
sc.world = bpy.data.worlds.new("AirshipV8_World")
sc.world.mist_settings.start = 36.0
sc.world.mist_settings.depth = 95.0
sc.world.mist_settings.falloff = 'QUADRATIC'
sc.world.use_nodes = True
wn = sc.world.node_tree.nodes; wl = sc.world.node_tree.links; wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_bg.inputs["Color"].default_value = (0.28, 0.56, 0.96, 1.0)
w_bg.inputs["Strength"].default_value = 0.18
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# Freestyle dual LineSet: Deep #101E3A variable outer contour + subtle inner gore seams
sc.render.use_freestyle = True
fl = sc.view_layers[0].freestyle_settings
fl.crease_angle = math.radians(138)
while len(fl.linesets) > 0:
    fl.linesets.remove(fl.linesets[0])

ls_out = fl.linesets.new("V8_OuterContour")
ls_out.select_silhouette = True; ls_out.select_border = True; ls_out.select_external_contour = True
ls_out.select_crease = False; ls_out.select_edge_mark = False
st_out = ls_out.linestyle
st_out.color = (0.010, 0.024, 0.078); st_out.alpha = 0.94; st_out.thickness = 3.5
mod_t = st_out.thickness_modifiers.new("Calligraphy", 'ALONG_STROKE')
mod_t.mapping = 'CURVE'; mod_t.value_min = 2.0; mod_t.value_max = 4.0

ls_in = fl.linesets.new("V8_InnerCrease")
ls_in.select_silhouette = False; ls_in.select_border = False; ls_in.select_external_contour = False
ls_in.select_crease = True; ls_in.select_edge_mark = True; ls_in.select_ridge_valley = True
st_in = ls_in.linestyle
st_in.color = (0.022, 0.055, 0.16); st_in.alpha = 0.50; st_in.thickness = 1.05

# True 3-Tone Cel Shader Helper (same acclaimed V7 cel shading!)
def make_cel_mat(name, col_shadow, col_mid, col_lit, col_rim=(1.0, 0.96, 0.84), rim_str=0.34, spec_str=0.18, bounce_col=(0.42, 0.82, 0.98), bounce_str=0.20):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    ns = mat.node_tree.nodes; lk = mat.node_tree.links; ns.clear()
    out = ns.new("ShaderNodeOutputMaterial")
    diff = ns.new("ShaderNodeBsdfDiffuse"); diff.inputs["Color"].default_value = (1,1,1,1)
    s2r = ns.new("ShaderNodeShaderToRGB"); lk.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
    texcoord = ns.new("ShaderNodeTexCoord")
    noise = ns.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 18.0; noise.inputs["Detail"].default_value = 5.0
    lk.new(texcoord.outputs["Object"], noise.inputs["Vector"])
    rgb2bw = ns.new("ShaderNodeRGBToBW"); lk.new(s2r.outputs["Color"], rgb2bw.inputs["Color"])
    noise_off = ns.new("ShaderNodeMath"); noise_off.operation = 'MULTIPLY_ADD'
    noise_off.inputs[1].default_value = 0.05; noise_off.inputs[2].default_value = -0.025
    lk.new(noise.outputs["Fac"], noise_off.inputs[0])
    lit_val = ns.new("ShaderNodeMath"); lit_val.operation = 'ADD'
    lk.new(rgb2bw.outputs["Val"], lit_val.inputs[0]); lk.new(noise_off.outputs["Value"], lit_val.inputs[1])

    ramp = ns.new("ShaderNodeValToRGB"); cr = ramp.color_ramp; cr.interpolation = 'LINEAR'
    cr.elements[0].position = 0.28; cr.elements[0].color = (*col_shadow, 1.0)
    cr.elements[1].position = 0.66; cr.elements[1].color = (*col_lit, 1.0)
    e_s2 = cr.elements.new(0.32); e_s2.color = (*col_mid, 1.0)
    e_m2 = cr.elements.new(0.60); e_m2.color = (*col_mid, 1.0)
    lk.new(lit_val.outputs["Value"], ramp.inputs["Fac"])

    spec_ramp = ns.new("ShaderNodeValToRGB"); spec_ramp.color_ramp.interpolation = 'CONSTANT'
    spec_ramp.color_ramp.elements[0].color = (0,0,0,1); spec_ramp.color_ramp.elements[1].position = 0.80; spec_ramp.color_ramp.elements[1].color = (1,1,1,1)
    lk.new(lit_val.outputs["Value"], spec_ramp.inputs["Fac"])
    mix_spec = ns.new("ShaderNodeMix"); mix_spec.data_type = 'RGBA'; mix_spec.blend_type = 'ADD'
    mix_spec.inputs["Factor"].default_value = spec_str
    lk.new(ramp.outputs["Color"], mix_spec.inputs["A"]); lk.new(spec_ramp.outputs["Color"], mix_spec.inputs["B"])

    geom = ns.new("ShaderNodeNewGeometry"); sep = ns.new("ShaderNodeSeparateXYZ")
    lk.new(geom.outputs["Normal"], sep.inputs["Vector"])
    neg_z = ns.new("ShaderNodeMath"); neg_z.operation = 'MULTIPLY'; neg_z.inputs[1].default_value = -1.0
    lk.new(sep.outputs["Z"], neg_z.inputs[0])
    bc = ns.new("ShaderNodeMapRange"); bc.inputs["From Min"].default_value = 0.15; bc.inputs["From Max"].default_value = 0.85; bc.inputs["To Max"].default_value = bounce_str
    lk.new(neg_z.outputs["Value"], bc.inputs["Value"])
    mix_b = ns.new("ShaderNodeMix"); mix_b.data_type = 'RGBA'; mix_b.blend_type = 'MIX'
    mix_b.inputs["B"].default_value = (*bounce_col, 1.0)
    lk.new(bc.outputs["Result"], mix_b.inputs["Factor"]); lk.new(mix_spec.outputs["Result"], mix_b.inputs["A"])

    lw = ns.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.34
    rr = ns.new("ShaderNodeValToRGB"); rr.color_ramp.elements[0].position = 0.58; rr.color_ramp.elements[0].color = (0,0,0,1); rr.color_ramp.elements[1].position = 0.72; rr.color_ramp.elements[1].color = (1,1,1,1)
    lk.new(lw.outputs["Facing"], rr.inputs["Fac"])
    rm = ns.new("ShaderNodeMath"); rm.operation = 'MULTIPLY'; rm.inputs[1].default_value = rim_str
    lk.new(rr.outputs["Color"], rm.inputs["0"] if "0" in rm.inputs else rm.inputs[0])
    mix_r = ns.new("ShaderNodeMix"); mix_r.data_type = 'RGBA'; mix_r.blend_type = 'ADD'
    mix_r.inputs["B"].default_value = (*col_rim, 1.0)
    lk.new(rm.outputs["Value"], mix_r.inputs["Factor"]); lk.new(mix_b.outputs["Result"], mix_r.inputs["A"])

    em_out = ns.new("ShaderNodeEmission"); em_out.inputs["Strength"].default_value = 1.0
    lk.new(mix_r.outputs["Result"], em_out.inputs["Color"]); lk.new(em_out.outputs["Emission"], out.inputs["Surface"])
    return mat

# Real lit PBR interior materials (responds authentically to our 3 interior warm chandelier POINT lights & shadows!)
def make_interior_pbr(name, col, rough=0.45, metal=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs["Base Color"].default_value = (*col, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return mat

def make_emissive_mat(name, col, strength=5.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    ns = mat.node_tree.nodes; lk = mat.node_tree.links; ns.clear()
    out = ns.new("ShaderNodeOutputMaterial")
    em = ns.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*col, 1.0); em.inputs["Strength"].default_value = strength
    lk.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat

# REAL TRANSPARENT ARCHITECTURAL GLASS PANE (lets camera see right inside the lit wooden cabin + subtle sky reflection sheen!)
def make_clear_window_glass(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.surface_render_method = 'BLENDED'
    ns = mat.node_tree.nodes; lk = mat.node_tree.links; ns.clear()
    out = ns.new("ShaderNodeOutputMaterial")
    mix_sh = ns.new("ShaderNodeMixShader")
    trans = ns.new("ShaderNodeBsdfTransparent")
    trans.inputs["Color"].default_value = (0.94, 0.97, 1.0, 1.0)
    em_refl = ns.new("ShaderNodeEmission")
    em_refl.inputs["Color"].default_value = (0.68, 0.88, 1.0, 1.0) # cool daylight glass reflection sheen
    em_refl.inputs["Strength"].default_value = 1.15
    lw = ns.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.25
    mr = ns.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.0; mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = 0.14; mr.inputs["To Max"].default_value = 0.34 # 66%-86% transparent!
    lk.new(lw.outputs["Fresnel"], mr.inputs["Value"])
    lk.new(mr.outputs["Result"], mix_sh.inputs["Fac"])
    lk.new(trans.outputs["BSDF"], mix_sh.inputs[1])
    lk.new(em_refl.outputs["Emission"], mix_sh.inputs[2])
    lk.new(mix_sh.outputs["Shader"], out.inputs["Surface"])
    return mat

mat_hull_cream = make_cel_mat("Mat_HullCreamV8", (0.08, 0.20, 0.52), (0.50, 0.68, 0.90), (0.97, 0.95, 0.89), rim_str=0.34, spec_str=0.18, bounce_str=0.22)
mat_hull_cobalt = make_cel_mat("Mat_HullCobaltV8", (0.010, 0.032, 0.16), (0.032, 0.12, 0.44), (0.09, 0.30, 0.78), rim_str=0.38, spec_str=0.22, bounce_str=0.12)
mat_brass = make_cel_mat("Mat_BrassV8", (0.09, 0.042, 0.008), (0.42, 0.21, 0.035), (0.86, 0.58, 0.14), rim_str=0.42, spec_str=0.32, bounce_str=0.06)
mat_gondola_navy = make_cel_mat("Mat_GondolaNavyV8", (0.006, 0.016, 0.065), (0.024, 0.062, 0.19), (0.065, 0.15, 0.35), rim_str=0.32, spec_str=0.18, bounce_str=0.10)
mat_cable = make_cel_mat("Mat_CableV8", (0.02, 0.04, 0.10), (0.07, 0.12, 0.22), (0.16, 0.24, 0.38), rim_str=0.2, spec_str=0.1, bounce_str=0.0)
mat_pennant = make_cel_mat("Mat_PennantV8", (0.04, 0.14, 0.48), (0.10, 0.34, 0.82), (0.26, 0.68, 0.98), rim_str=0.4, spec_str=0.15, bounce_str=0.1)

# Real Interior Lit PBR Materials
mat_wood_floor = make_interior_pbr("Mat_WoodFloor", (0.16, 0.065, 0.028), rough=0.38)
mat_wood_wall = make_interior_pbr("Mat_WoodWall", (0.10, 0.048, 0.032), rough=0.55)
mat_int_brass = make_interior_pbr("Mat_IntBrass", (0.78, 0.54, 0.16), rough=0.28, metal=0.85)
mat_books = make_interior_pbr("Mat_Books", (0.24, 0.14, 0.34), rough=0.65)
mat_bulb = make_emissive_mat("Mat_ChandelierBulb", (1.0, 0.78, 0.35), strength=14.0)
mat_holo_globe = make_emissive_mat("Mat_HoloGlobe", (0.35, 0.86, 1.0), strength=6.0)
mat_porthole = make_emissive_mat("Mat_PortholeWarm", (1.0, 0.66, 0.22), strength=3.2)
mat_clear_glass = make_clear_window_glass("Mat_ClearGlassV8")

col_ink = bpy.data.collections.new("V8_AirshipInk")
col_no_ink = bpy.data.collections.new("V8_NoFreestyle")
sc.collection.children.link(col_ink)
sc.collection.children.link(col_no_ink)
ls_out.select_by_collection = True; ls_out.collection = col_ink; ls_out.collection_negation = 'INCLUSIVE'
ls_in.select_by_collection = True; ls_in.collection = col_ink; ls_in.collection_negation = 'INCLUSIVE'

ship = bpy.data.objects.new("Airship_Root", None)
sc.collection.objects.link(ship)

def link_ship(obj, mat=None, inked=True):
    (col_ink if inked else col_no_ink).objects.link(obj)
    obj.parent = ship
    if mat and len(obj.data.materials) == 0:
        obj.data.materials.append(mat)
    return obj

def add_box(bm_t, cx, cy, cz, sx, sy, sz):
    res = bmesh.ops.create_cube(bm_t, size=1.0)
    for v in res['verts']:
        v.co = Vector((cx + v.co.x * sx, cy + v.co.y * sy, cz + v.co.z * sz))

# 1. 24-GORE PILLOWY ENVELOPE (Smooth stern + cobalt nose & equatorial band)
bm = bmesh.new()
n_u, n_v, n_gores = 72, 72, 24
L, R_max = 8.6, 2.95
ring_xs = [-6.0, -3.6, -1.2, 1.2, 3.6, 5.8]
verts_grid = []
for iu in range(n_u + 1):
    u = iu / n_u; t_ang = u * math.pi; x = -L * math.cos(t_ang)
    base_r = R_max * (math.sin(t_ang) ** 0.86) * (0.90 + 0.14 * math.sin(u * math.pi * 0.72))
    rib_cinch = 1.0
    for rx in ring_xs:
        d = abs(x - rx)
        if d < 0.26: rib_cinch -= 0.022 * math.cos((d / 0.26) * math.pi * 0.5)
    rv = []
    for iv in range(n_v):
        theta = (iv / n_v) * math.pi * 2.0
        gore = 1.0 + 0.036 * abs(math.sin(theta * (n_gores * 0.5))) * (math.sin(t_ang) ** 0.5)
        r = max(0.035, base_r * rib_cinch * gore)
        rv.append(bm.verts.new((x, r * math.cos(theta), r * math.sin(theta) + 3.2)))
    verts_grid.append(rv)
for iu in range(n_u):
    for iv in range(n_v):
        iv2 = (iv + 1) % n_v
        f = bm.faces.new((verts_grid[iu][iv], verts_grid[iu+1][iv], verts_grid[iu+1][iv2], verts_grid[iu][iv2]))
        f.smooth = True
        cx = sum(v.co.x for v in f.verts) / 4.0; cz = sum(v.co.z for v in f.verts) / 4.0
        f.material_index = 1 if (cx > 5.15 or (cx > -6.9 and abs(cz - 3.2) < 0.43)) else 0
m_hull = bpy.data.meshes.new("Airship_Hull_V8"); bm.to_mesh(m_hull); bm.free()
o_hull = bpy.data.objects.new("Airship_Hull", m_hull)
o_hull.data.materials.append(mat_hull_cream); o_hull.data.materials.append(mat_hull_cobalt)
link_ship(o_hull)

# Brass bulkhead rings + Nose Cone + Bowsprit + 18 Rivets
for idx, rx in enumerate(ring_xs):
    u_a = math.acos(max(-1.0, min(1.0, -rx / L))) / math.pi
    rr = R_max * (math.sin(u_a * math.pi) ** 0.86) * (0.90 + 0.14 * math.sin(u_a * math.pi * 0.72)) * 1.018
    bm_r = bmesh.new(); ring_v = []
    for i in range(64):
        a = (i / 64) * math.pi * 2; sub = []
        for j in range(10):
            b = (j / 10) * math.pi * 2; pr = rr + math.sin(b) * 0.085
            sub.append(bm_r.verts.new((rx + math.cos(b) * 0.085, math.cos(a) * pr, 3.2 + math.sin(a) * pr)))
        ring_v.append(sub)
    for i in range(64):
        i2 = (i + 1) % 64
        for j in range(10):
            j2 = (j + 1) % 10
            bm_r.faces.new((ring_v[i][j], ring_v[i2][j], ring_v[i2][j2], ring_v[i][j2])).smooth = True
    mr = bpy.data.meshes.new(f"Ring_{idx}"); bm_r.to_mesh(mr); bm_r.free()
    link_ship(bpy.data.objects.new(f"Hull_BrassRing_{idx}", mr), mat_brass)

bm_n = bmesh.new(); bmesh.ops.create_cone(bm_n, cap_ends=True, segments=32, radius1=0.92, radius2=0.16, depth=1.05)
mn = bpy.data.meshes.new("NoseV8"); bm_n.to_mesh(mn); bm_n.free()
on = bpy.data.objects.new("Airship_NoseCone", mn); on.location = (8.52,0,3.2); on.rotation_euler = (0, math.radians(90), 0)
for p in on.data.polygons: p.use_smooth = True
link_ship(on, mat_brass)

bm_bs = bmesh.new(); bmesh.ops.create_cone(bm_bs, cap_ends=True, segments=16, radius1=0.11, radius2=0.02, depth=2.35)
mbs = bpy.data.meshes.new("BowspritV8"); bm_bs.to_mesh(mbs); bm_bs.free()
obs = bpy.data.objects.new("Airship_Bowsprit", mbs); obs.location = (9.95,0,3.2); obs.rotation_euler = (0, math.radians(90), 0)
link_ship(obs, mat_brass)

bm_rv = bmesh.new()
for ri in range(18):
    a = (ri / 18) * math.pi * 2
    res = bmesh.ops.create_icosphere(bm_rv, subdivisions=1, radius=0.068)
    for v in res['verts']: v.co += Vector((8.02, math.cos(a)*0.94, 3.2+math.sin(a)*0.94))
mrv = bpy.data.meshes.new("RivetsV8"); bm_rv.to_mesh(mrv); bm_rv.free()
link_ship(bpy.data.objects.new("Airship_NoseRivets", mrv), mat_brass)

# 2. THICKENED CRUCIFORM TAIL FINS + FLUTTERING PENNANT
for name, deg, span in (("Fin_Dorsal",0,2.55),("Fin_Ventral",180,2.05),("Fin_Port",90,2.45),("Fin_Starboard",-90,2.45)):
    bm_f = bmesh.new(); pts = [(-4.1,0),(-7.9,0),(-8.45,span),(-6.35,span)]; th = 0.16
    fr = [bm_f.verts.new((px,-th*0.5,pz)) for px,pz in pts]
    bk = [bm_f.verts.new((px, th*0.5,pz)) for px,pz in pts]
    bm_f.faces.new(fr); bm_f.faces.new(list(reversed(bk)))
    for i in range(4): bm_f.faces.new((fr[i], fr[(i+1)%4], bk[(i+1)%4], bk[i]))
    for frac in (0.28,0.54,0.78):
        x0 = -4.1 + (-6.35+4.1)*frac; x1 = -7.9 + (-8.45+7.9)*frac; z0 = span*frac
        add_box(bm_f, (x0+x1)*0.5, 0, z0, abs(x1-x0)*0.92, th*1.45, 0.11)
    mf = bpy.data.meshes.new(name+"_V8"); bm_f.to_mesh(mf); bm_f.free()
    of = bpy.data.objects.new(name, mf)
    of.rotation_euler = (math.radians(deg), 0, 0)
    of.location = (0, -math.sin(math.radians(deg))*1.35, 3.2+math.cos(math.radians(deg))*1.35)
    link_ship(of, mat_hull_cobalt)

bm_fl = bmesh.new(); fg = []
for ix in range(19):
    u = ix/18.0; px = -8.2 - u*3.4; hh = 0.42*(1-u*0.88)
    fg.append([bm_fl.verts.new((px, 0, 6.25 + ((iz/4.0)*2-1)*hh)) for iz in range(5)])
for ix in range(18):
    for iz in range(4): bm_fl.faces.new((fg[ix][iz], fg[ix+1][iz], fg[ix+1][iz+1], fg[ix][iz+1])).smooth = True
mfl = bpy.data.meshes.new("PennantV8"); bm_fl.to_mesh(mfl); bm_fl.free()
ofl = bpy.data.objects.new("Airship_Pennant", mfl); link_ship(ofl, mat_pennant)
wav = ofl.modifiers.new("Flutter", 'WAVE'); wav.use_x=True; wav.use_y=False; wav.use_normal=True
wav.height=0.28; wav.width=1.15; wav.speed=0.35; wav.start_position_x=-8.2

# 3. REAL MODELED CONSERVATORY GONDOLA INTERIOR + TRANSPARENT GLASS WINDOWS + 3 POINT-LIGHT CHANDELIERS!
Z_OFF = -0.95 # lowered elegant clearance
# Sculpted boat-hull lower gondola + brass gunwale rub-rail + 4 warm glowing brass portholes!
bm_g = bmesh.new(); gg = []
for ir in range(17):
    u = ir/16.0; gx = -3.7 + u*7.8; ws = math.sin(u*math.pi)**0.52; w = max(0.08, 1.24*ws)
    keel = -1.78 - 0.55*(math.sin(u*math.pi)**0.7) + Z_OFF
    deck = -0.82 + 0.14*(u-0.5)**2 + Z_OFF
    ring = []
    for ip in range(12):
        a = (ip/12.0)*math.pi*2; py = math.cos(a)*w; pz = deck if math.sin(a)>0 else (deck+keel)*0.5 + math.sin(a)*(deck-keel)*0.5
        ring.append(bm_g.verts.new((gx, py, pz)))
    gg.append(ring)
for ir in range(16):
    for ip in range(12):
        bm_g.faces.new((gg[ir][ip], gg[ir+1][ip], gg[ir+1][(ip+1)%12], gg[ir][(ip+1)%12])).smooth = True
mg = bpy.data.meshes.new("GondolaHullV8"); bm_g.to_mesh(mg); bm_g.free()
link_ship(bpy.data.objects.new("Gondola_Hull", mg), mat_gondola_navy)

# 4 Brass-rimmed warm cabin portholes along lower boat hull
bm_ph_ring = bmesh.new(); bm_ph_glow = bmesh.new()
for px in (-1.9, -0.6, 0.7, 2.0):
    for sy in (-1, 1):
        res1 = bmesh.ops.create_cone(bm_ph_ring, cap_ends=True, segments=16, radius1=0.18, radius2=0.18, depth=0.14)
        for v in res1['verts']:
            v.co = Vector((px + v.co.x, sy*1.12 + v.co.z, -2.18 + v.co.y))
        res2 = bmesh.ops.create_cone(bm_ph_glow, cap_ends=True, segments=16, radius1=0.125, radius2=0.125, depth=0.16)
        for v in res2['verts']:
            v.co = Vector((px + v.co.x, sy*1.13 + v.co.z, -2.18 + v.co.y))
mphr = bpy.data.meshes.new("PortholeRings"); bm_ph_ring.to_mesh(mphr); bm_ph_ring.free()
mphg = bpy.data.meshes.new("PortholeGlow"); bm_ph_glow.to_mesh(mphg); bm_ph_glow.free()
link_ship(bpy.data.objects.new("Gondola_PortholeRings", mphr), mat_brass)
link_ship(bpy.data.objects.new("Gondola_PortholeGlow", mphg), mat_porthole, inked=False)

# REAL 3D HOLLOW INTERIOR ROOM: Warm dark mahogany floor + arched wood rear bulkhead + ceiling trusses!
bm_flr = bmesh.new()
add_box(bm_flr, 0.15, 0.0, -1.73, 4.95, 1.84, 0.12) # Mahogany cabin floor
mflr = bpy.data.meshes.new("CabinFloor"); bm_flr.to_mesh(mflr); bm_flr.free()
link_ship(bpy.data.objects.new("Interior_Floor", mflr), mat_wood_floor, inked=False)

bm_wall = bmesh.new()
add_box(bm_wall, -2.28, 0.0, -1.06, 0.12, 1.72, 1.28) # Aft wood bulkhead wall
add_box(bm_wall,  0.15, 0.0, -0.44, 4.86, 1.62, 0.14) # Interior wood ceiling panel
# Interior bookshelves on aft/mid walls
add_box(bm_wall, -1.96, 0.56, -1.16, 0.42, 0.42, 1.05)
add_box(bm_wall, -1.96,-0.56, -1.16, 0.42, 0.42, 1.05)
# Central wooden navigation chart table
add_box(bm_wall, 0.25, 0.0, -1.36, 1.45, 0.72, 0.09) # Table top
add_box(bm_wall, 0.25, 0.0, -1.55, 0.42, 0.32, 0.36) # Table pedestal
mwl = bpy.data.meshes.new("CabinWood"); bm_wall.to_mesh(mwl); bm_wall.free()
link_ship(bpy.data.objects.new("Interior_Woodwork", mwl), mat_wood_wall, inked=False)

# Interior Brass Furnishings: Ship's Helm Wheel, Astrolabe Stand, 3 Ornate Ceiling Chandeliers!
bm_ib = bmesh.new()
# Helm column & spoked brass helm wheel at bow (x=1.85)
add_box(bm_ib, 1.88, 0.0, -1.42, 0.20, 0.24, 0.58)
for sp in range(8):
    a = (sp/8.0)*math.pi*2
    res = bmesh.ops.create_cube(bm_ib, size=1.0)
    for v in res['verts']:
        v.co = Vector((1.72 + v.co.x*0.04, math.cos(a)*(v.co.z*0.36 + 0.18), -1.14 + math.sin(a)*(v.co.z*0.36 + 0.18)))
# 3 Hanging Brass Chandelier fixtures + curved arch ceiling ribs
for cx in (-1.25, 0.20, 1.55):
    add_box(bm_ib, cx, 0.0, -0.56, 0.06, 0.06, 0.26)
    add_box(bm_ib, cx, 0.0, -0.70, 0.36, 0.36, 0.05)
# Brass astrolabe cradle on chart table
add_box(bm_ib, 0.25, 0.0, -1.24, 0.14, 0.14, 0.18)
mib = bpy.data.meshes.new("InteriorBrass"); bm_ib.to_mesh(mib); bm_ib.free()
link_ship(bpy.data.objects.new("Interior_BrassFurniture", mib), mat_int_brass, inked=False)

# Glowing Interior Holographic Astrolabe Globe on Chart Table + 3 Tiny Warm Chandelier Bulbs + 3 REAL POINT LIGHTS!
bm_blb = bmesh.new()
for cx in (-1.25, 0.20, 1.55):
    res = bmesh.ops.create_uvsphere(bm_blb, u_segments=10, v_segments=8, radius=0.11)
    for v in res['verts']: v.co += Vector((cx, 0.0, -0.78))
    # Actual Blender POINT light inside the cabin casting warm golden shadows onto the dark wood floor & brass!
    ld = bpy.data.lights.new(f"CabinLight_{cx:.1f}", 'POINT')
    ld.energy = 85.0
    ld.color = (1.0, 0.72, 0.32)
    ld.shadow_soft_size = 0.22
    lo = bpy.data.objects.new(f"CabinLight_{cx:.1f}", ld)
    lo.location = (cx, 0.0, -0.92)
    sc.collection.objects.link(lo)
    lo.parent = ship
mblb = bpy.data.meshes.new("ChandelierBulbs"); bm_blb.to_mesh(mblb); bm_blb.free()
link_ship(bpy.data.objects.new("Interior_ChandelierBulbs", mblb), mat_bulb, inked=False)

bm_gl = bmesh.new(); bmesh.ops.create_uvsphere(bm_gl, u_segments=14, v_segments=10, radius=0.18)
mgl = bpy.data.meshes.new("HoloGlobe"); bm_gl.to_mesh(mgl); bm_gl.free()
ogl = bpy.data.objects.new("Interior_HoloGlobe", mgl); ogl.location = (0.25, 0.0, -1.04)
link_ship(ogl, mat_holo_globe, inked=False)

# TRANSPARENT GLASS WINDOW PANES (left, right, bow conservatory glazing — see straight inside!)
bm_win = bmesh.new()
# Port & Starboard clear glass walls
for sy in (-0.86, 0.86):
    v0 = bm_win.verts.new((-2.25, sy, -1.70)); v1 = bm_win.verts.new((2.58, sy, -1.70))
    v2 = bm_win.verts.new((2.58, sy*0.92, -0.52)); v3 = bm_win.verts.new((-2.25, sy*0.92, -0.52))
    bm_win.faces.new((v0, v1, v2, v3))
# Forward panoramic bow glass
v0 = bm_win.verts.new((2.58, -0.86, -1.70)); v1 = bm_win.verts.new((2.58, 0.86, -1.70))
v2 = bm_win.verts.new((2.58, 0.79, -0.52)); v3 = bm_win.verts.new((2.58, -0.79, -0.52))
bm_win.faces.new((v0, v1, v2, v3))
mwin = bpy.data.meshes.new("ClearGlassWindows"); bm_win.to_mesh(mwin); bm_win.free()
link_ship(bpy.data.objects.new("Gondola_ClearGlass", mwin), mat_clear_glass, inked=False)

# Ornate Exterior Brass Conservatory Mullions, Arched Transoms, Roof Crown & Fore/Aft Balustrade Railings
bm_fr = bmesh.new()
for xi in range(9):
    px = -2.22 + xi * 0.60
    for sy in (-0.88, 0.88):
        add_box(bm_fr, px, sy, -1.11, 0.085, 0.09, 1.24)
# Horizontal transoms (upper arch lintel, mid window rail, lower sill!)
for sy in (-0.88, 0.88):
    add_box(bm_fr, 0.18, sy, -0.50, 4.92, 0.13, 0.12)
    add_box(bm_fr, 0.18, sy, -0.86, 4.88, 0.07, 0.05) # delicate mid window glazing bar!
    add_box(bm_fr, 0.18, sy, -1.70, 4.92, 0.15, 0.12)
# Arched roof cap + fore/aft balcony balustrades
add_box(bm_fr, 0.18, 0.0, -0.37, 4.86, 1.62, 0.18)
for rx in (-3.32, -3.00, -2.68, 2.86, 3.18, 3.48):
    for sy in (-0.76, 0.76): add_box(bm_fr, rx, sy, -1.55, 0.05, 0.05, 0.42)
for sy in (-0.76, 0.76):
    add_box(bm_fr, -3.00, sy, -1.35, 0.88, 0.06, 0.06)
    add_box(bm_fr,  3.16, sy, -1.35, 0.88, 0.06, 0.06)
mfr = bpy.data.meshes.new("GondolaBrassV8"); bm_fr.to_mesh(mfr); bm_fr.free()
link_ship(bpy.data.objects.new("Gondola_BrassFrames", mfr), mat_brass)

# 16 Taut Suspension Rigging Cables (Hull Belly Underside -> Gondola Roof Cornice!)
bm_cb = bmesh.new()
def hull_belly_pt(x, y_frac):
    u = math.acos(max(-1.0, min(1.0, -x / L))) / math.pi
    r = R_max * (math.sin(u*math.pi)**0.86) * (0.90 + 0.14*math.sin(u*math.pi*0.72)) * 0.96
    ang = -math.pi*0.5 + y_frac*0.55
    return Vector((x, r*math.cos(ang), 3.2 + r*math.sin(ang)))
pairs = [
    (-4.4,-1.0,(-2.2,-0.82,-0.50)),(-4.4,1.0,(-2.2,0.82,-0.50)),
    (-2.8,-0.9,(-1.4,-0.82,-0.50)),(-2.8,0.9,(-1.4,0.82,-0.50)),
    (-1.0,-0.8,(-0.4,-0.82,-0.50)),(-1.0,0.8,(-0.4,0.82,-0.50)),
    ( 1.0,-0.8,( 0.7,-0.82,-0.50)),( 1.0,0.8,( 0.7,0.82,-0.50)),
    ( 2.8,-0.9,( 1.7,-0.82,-0.50)),( 2.8,0.9,( 1.7,0.82,-0.50)),
    ( 4.6,-1.0,( 2.5,-0.80,-0.50)),( 4.6,1.0,( 2.5,0.80,-0.50)),
    ( 6.0,-0.7,( 3.4,-0.62,-1.36)),( 6.0,0.7,( 3.4,0.62,-1.36)),
    (-5.8,-0.7,(-3.2,-0.62,-1.36)),(-5.8,0.7,(-3.2,0.62,-1.36)),
]
for hx, yf, gp in pairs:
    v0, v1 = hull_belly_pt(hx, yf), Vector(gp); dv = v1 - v0; mid = (v0+v1)*0.5
    mt = Vector((0,0,1)).rotation_difference(dv.normalized()).to_matrix().to_4x4()
    res = bmesh.ops.create_cone(bm_cb, cap_ends=False, segments=6, radius1=0.036, radius2=0.036, depth=dv.length)
    for v in res['verts']: v.co = (mt @ v.co) + mid
mcb = bpy.data.meshes.new("CablesV8"); bm_cb.to_mesh(mcb); bm_cb.free()
link_ship(bpy.data.objects.new("Airship_RiggingCables", mcb), mat_cable)

# Twin Cowled Engine Nacelles + Spinning 4-Blade Brass Propellers
props_objs = []
for side, sy in (("Port", -2.45), ("Starboard", 2.45)):
    bm_st = bmesh.new(); add_box(bm_st, -0.6, sy*0.58, -1.50, 0.32, abs(sy)*0.85, 0.16)
    mst = bpy.data.meshes.new(f"StrutV8_{side}"); bm_st.to_mesh(mst); bm_st.free()
    link_ship(bpy.data.objects.new(f"EngineStrut_{side}", mst), mat_brass)
    bm_nc = bmesh.new(); bmesh.ops.create_uvsphere(bm_nc, u_segments=20, v_segments=12, radius=0.44)
    for v in bm_nc.verts:
        v.co.x *= 2.35
        if v.co.x < 0: v.co.y *= max(0.35, 1.0+v.co.x*0.55); v.co.z *= max(0.35, 1.0+v.co.x*0.55)
    mnc = bpy.data.meshes.new(f"NacelleV8_{side}"); bm_nc.to_mesh(mnc); bm_nc.free()
    onc = bpy.data.objects.new(f"EngineNacelle_{side}", mnc); onc.location = (-0.65, sy, -1.50)
    for p in onc.data.polygons: p.use_smooth = True
    link_ship(onc, mat_gondola_navy)
    bm_pr = bmesh.new(); bmesh.ops.create_uvsphere(bm_pr, u_segments=10, v_segments=8, radius=0.14)
    for bi in range(4):
        ang = (bi/4.0)*math.pi*2; res = bmesh.ops.create_cube(bm_pr, size=1.0)
        for v in res['verts']:
            lx, ly, lz = v.co.x*0.04, v.co.y*0.19, (v.co.z+0.55)*0.88
            lx2 = lx*math.cos(0.35) - ly*math.sin(0.35); ly2 = lx*math.sin(0.35) + ly*math.cos(0.35)
            v.co = Vector((lx2, ly2*math.cos(ang)-lz*math.sin(ang), ly2*math.sin(ang)+lz*math.cos(ang)))
    mpr = bpy.data.meshes.new(f"PropV8_{side}"); bm_pr.to_mesh(mpr); bm_pr.free()
    opr = bpy.data.objects.new(f"Propeller_{side}", mpr); opr.location = (-1.78, sy, -1.50)
    link_ship(opr, mat_brass); props_objs.append(opr)

# 4. 3D CURVED ORBITAL LYRIC RIBBON WRAPPING AROUND THE AIRSHIP (`心にも、ほら 虹がかかるよ`)!!
img_rib = bpy.data.images.load(RIBBON_IMG, check_existing=True)
mat_rib = bpy.data.materials.new("Mat_OrbitalLyricRingV8")
mat_rib.use_nodes = True
mat_rib.surface_render_method = 'BLENDED'
rns = mat_rib.node_tree.nodes; rlk = mat_rib.node_tree.links; rns.clear()
r_out = rns.new("ShaderNodeOutputMaterial")
r_mix = rns.new("ShaderNodeMixShader")
r_tr = rns.new("ShaderNodeBsdfTransparent")
r_em = rns.new("ShaderNodeEmission"); r_em.inputs["Strength"].default_value = 1.25
r_tex = rns.new("ShaderNodeTexImage"); r_tex.image = img_rib
r_uv = rns.new("ShaderNodeTexCoord")
rlk.new(r_uv.outputs["UV"], r_tex.inputs["Vector"])
rlk.new(r_tex.outputs["Color"], r_em.inputs["Color"])
rlk.new(r_tex.outputs["Alpha"], r_mix.inputs["Fac"])
rlk.new(r_tr.outputs["BSDF"], r_mix.inputs[1])
rlk.new(r_em.outputs["Emission"], r_mix.inputs[2])
rlk.new(r_mix.outputs["Shader"], r_out.inputs["Surface"])

# Curved cylindrical ring wrapping around the airship (R = 11.8m, height = 2.05m — passes IN FRONT of gondola & BEHIND hull/tail!)
ring_pivot = bpy.data.objects.new("LyricRing_TiltPivot", None)
sc.collection.objects.link(ring_pivot)
ring_pivot.parent = ship
ring_pivot.location = (0.0, 0.0, 0.85)
ring_pivot.rotation_euler = (math.radians(8.5), math.radians(-7.5), 0.0) # poetic planetary ring tilt!

bm_ring = bmesh.new()
R_ring = 12.2; H_ring = 1.95; segs = 96
ring_top = []; ring_bot = []
for i in range(segs + 1):
    u = i / segs # 0 -> 1 maps left-to-right across the front arc facing -Y camera!
    # Angle sweeps from -180° -> +180° centered at front (-Y = -90° = 3*pi/2)!
    # So u=0.5 sits DEAD CENTER facing the camera (-Y), with u increasing LEFT-TO-RIGHT across the front!
    ang = -math.pi * 0.5 + (u - 0.5) * math.pi * 2.0
    px = math.cos(ang) * R_ring
    py = math.sin(ang) * R_ring
    ring_bot.append(bm_ring.verts.new((px, py, -H_ring * 0.5)))
    ring_top.append(bm_ring.verts.new((px, py,  H_ring * 0.5)))
uv_rl = bm_ring.loops.layers.uv.new("UVMap")
for i in range(segs):
    f = bm_ring.faces.new((ring_bot[i], ring_bot[i+1], ring_top[i+1], ring_top[i]))
    f.smooth = True
    u0, u1 = i / segs, (i + 1) / segs
    for loop, uv in zip(f.loops, [(u0, 0.0), (u1, 0.0), (u1, 1.0), (u0, 1.0)]):
        loop[uv_rl].uv = uv
m_ring = bpy.data.meshes.new("OrbitalLyricRing_Mesh"); bm_ring.to_mesh(m_ring); bm_ring.free()
o_ring = bpy.data.objects.new("Airship_LyricRing", m_ring)
o_ring.data.materials.append(mat_rib)
col_no_ink.objects.link(o_ring)
o_ring.parent = ring_pivot

# 5. CURVED SKY CYCLORAMA + DEPTH-LAYERED 3D FOREGROUND & MIDGROUND CLOUDS
img_sky = bpy.data.images.load(SKY_IMG, check_existing=True)
mat_sky = bpy.data.materials.new("Mat_SkyDomeV8"); mat_sky.use_nodes = True
sns = mat_sky.node_tree.nodes; slk = mat_sky.node_tree.links; sns.clear()
s_out = sns.new("ShaderNodeOutputMaterial"); s_em = sns.new("ShaderNodeEmission"); s_em.inputs["Strength"].default_value = 1.04
s_tex = sns.new("ShaderNodeTexImage"); s_tex.image = img_sky; s_tex.extension = 'EXTEND'
s_uv = sns.new("ShaderNodeTexCoord"); slk.new(s_uv.outputs["UV"], s_tex.inputs["Vector"])
slk.new(s_tex.outputs["Color"], s_em.inputs["Color"]); slk.new(s_em.outputs["Emission"], s_out.inputs["Surface"])

bm_cy = bmesh.new(); cy_g = []
for iu in range(37):
    ang = math.radians(-56 + (iu/36.0)*112)
    cy_g.append([bm_cy.verts.new((math.sin(ang)*68.0, math.cos(ang)*68.0-12.0, -14.0+(iv/18.0)*58.0)) for iv in range(19)])
uv_c = bm_cy.loops.layers.uv.new("UVMap")
for iu in range(36):
    for iv in range(18):
        f = bm_cy.faces.new((cy_g[iu][iv], cy_g[iu+1][iv], cy_g[iu+1][iv+1], cy_g[iu][iv+1])); f.smooth = True
        for l, uv in zip(f.loops, [(iu/36,iv/18),((iu+1)/36,iv/18),((iu+1)/36,(iv+1)/18),(iu/36,(iv+1)/18)]): l[uv_c].uv = uv
mcy = bpy.data.meshes.new("SkyDomeV8"); bm_cy.to_mesh(mcy); bm_cy.free()
ocy = bpy.data.objects.new("Sky_Cyclorama", mcy); ocy.data.materials.append(mat_sky)
ocy.scale = (1.35, 1.0, 1.35); ocy.location = (0.0, 22.0, -4.0)
col_no_ink.objects.link(ocy)

def make_cloud_mat(name, alpha_peak=0.62):
    mat = bpy.data.materials.new(name); mat.use_nodes = True; mat.surface_render_method = 'BLENDED'
    ns = mat.node_tree.nodes; lk = mat.node_tree.links; ns.clear()
    out = ns.new("ShaderNodeOutputMaterial"); mx = ns.new("ShaderNodeMixShader")
    tr = ns.new("ShaderNodeBsdfTransparent"); em = ns.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (0.98, 0.99, 1.0, 1.0); em.inputs["Strength"].default_value = 1.05
    uv = ns.new("ShaderNodeTexCoord"); gr = ns.new("ShaderNodeTexGradient"); gr.gradient_type = 'QUADRATIC_SPHERE'
    mp = ns.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (-1,-1,0); mp.inputs["Scale"].default_value = (2,2,1)
    lk.new(uv.outputs["UV"], mp.inputs["Vector"]); lk.new(mp.outputs["Vector"], gr.inputs["Vector"])
    no = ns.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 4.2; no.inputs["Detail"].default_value = 6.0
    lk.new(uv.outputs["UV"], no.inputs["Vector"])
    ml = ns.new("ShaderNodeMath"); ml.operation = 'MULTIPLY'
    lk.new(gr.outputs["Fac"], ml.inputs[0]); lk.new(no.outputs["Fac"], ml.inputs[1])
    rp = ns.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].position = 0.12; rp.color_ramp.elements[0].color = (0,0,0,1)
    rp.color_ramp.elements[1].position = 0.50; rp.color_ramp.elements[1].color = (alpha_peak,alpha_peak,alpha_peak,1)
    lk.new(ml.outputs["Value"], rp.inputs["Fac"]); lk.new(rp.outputs["Color"], mx.inputs["Fac"])
    lk.new(tr.outputs["BSDF"], mx.inputs[1]); lk.new(em.outputs["Emission"], mx.inputs[2]); lk.new(mx.outputs["Shader"], out.inputs["Surface"])
    return mat

mat_cfg = make_cloud_mat("Mat_CloudFGV8", 0.52)
def add_cloud(name, loc, sxy):
    bm_c = bmesh.new()
    f = bm_c.faces.new([bm_c.verts.new(p) for p in ((-1,0,-1),(1,0,-1),(1,0,1),(-1,0,1))])
    ul = bm_c.loops.layers.uv.new("UVMap")
    for l, uv in zip(f.loops, [(0,0),(1,0),(1,1),(0,1)]): l[ul].uv = uv
    m = bpy.data.meshes.new(name); bm_c.to_mesh(m); bm_c.free()
    o = bpy.data.objects.new(name, m); o.location = loc; o.scale = (sxy[0], 1.0, sxy[1]); o.data.materials.append(mat_cfg)
    col_no_ink.objects.link(o); return o

c_fg1 = add_cloud("Cloud_FG_1", (11.0, -21.0, -2.5), (11.5, 4.0))
c_fg2 = add_cloud("Cloud_FG_2", (-5.0, -19.0, -4.0), (9.5, 3.4))

# 6. SUN LIGHT + 85MM TELEPHOTO HERO CAMERA + SYNCHRONIZED 3D LYRIC RING ORBITAL SCROLL!
sun_d = bpy.data.lights.new("Sun_TopLeftV8", 'SUN'); sun_d.energy = 1.95; sun_d.color = (1.0, 0.96, 0.88)
sun_o = bpy.data.objects.new("Sun_TopLeftV8", sun_d); sun_o.rotation_euler = (math.radians(52), math.radians(18), math.radians(-32))
sc.collection.objects.link(sun_o)

cam_d = bpy.data.cameras.new("Cam_Airship85mmV8"); cam_d.lens = 85.0; cam_d.clip_end = 500.0
cam_o = bpy.data.objects.new("Cam_Airship85mmV8", cam_d); sc.collection.objects.link(cam_o); sc.camera = cam_o
target = bpy.data.objects.new("Cam_TargetV8", None); sc.collection.objects.link(target)
trk = cam_o.constraints.new('TRACK_TO'); trk.target = target; trk.track_axis = 'TRACK_NEGATIVE_Z'; trk.up_axis = 'UP_Y'

# Keyframe Airship glide + 18° Camera Orbit + Smooth 3D Orbital Lyric Ring Scroll (`心にも、 -> ほら -> 虹が -> かかるよ`)!
for f in (1, 120, 240):
    u = (f - 1) / 239.0
    ship.location = (-2.4 + u*4.8, 0.0, 0.9 + u*0.8 + math.sin(u*math.pi)*0.24)
    ship.rotation_euler = (math.radians(2.8*math.sin(u*math.pi)), math.radians(-2.5 + u*1.5), math.radians(16.0 - u*8.0))
    ship.keyframe_insert("location", frame=f); ship.keyframe_insert("rotation_euler", frame=f)

    # 18° smooth orbital telephoto tracking arc
    ang = math.radians(-16.0 + u*18.0)
    dist = 61.0 - u*5.5
    cam_o.location = (math.sin(ang)*dist + ship.location.x*0.45, -math.cos(ang)*dist, -5.0 + u*1.5)
    cam_o.keyframe_insert("location", frame=f)
    target.location = (ship.location.x - 0.3, 0.0, ship.location.z + 1.55)
    target.keyframe_insert("location", frame=f)

    # Scroll 3D Lyric Ribbon smoothly right-to-left across camera center (`+36° -> -42°` around local Z!)
    # At f=1 (+36°): `心にも、` enters dead-center; at f=120 (-3°): `ほら 虹が` center; at f=240 (-42°): `かかるよ` exits cleanly!
    o_ring.rotation_euler = (0.0, 0.0, math.radians(34.0 - u*76.0))
    o_ring.keyframe_insert("rotation_euler", frame=f)

    c_fg1.location = (12.0 - u*20.0, -21.0, -2.6 + u*0.8); c_fg1.keyframe_insert("location", frame=f)
    c_fg2.location = (-4.0 - u*14.0, -19.0, -4.0 + u*0.5); c_fg2.keyframe_insert("location", frame=f)

for po in props_objs:
    po.rotation_euler = (0,0,0); po.keyframe_insert("rotation_euler", frame=1)
    po.rotation_euler = (math.radians(360*14),0,0); po.keyframe_insert("rotation_euler", frame=240)

for oa in (o_ring, *props_objs):
    if oa.animation_data and oa.animation_data.action:
        for fc in getattr(oa.animation_data.action, "fcurves", []):
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

# 7. COMPOSITOR: MIST 14% + FOG GLOW BLOOM
ng = bpy.data.node_groups.new("AirshipV8_Comp", 'CompositorNodeTree')
sc.compositing_node_group = ng
ng.interface.new_socket(name="Image", in_out='OUTPUT', socket_type='NodeSocketColor')
cns = ng.nodes; clk = ng.links
rl = cns.new("CompositorNodeRLayers")
mm = cns.new("ShaderNodeMath"); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 0.14
clk.new(rl.outputs["Mist"], mm.inputs[0])
mxm = cns.new("ShaderNodeMix"); mxm.data_type = 'RGBA'; mxm.blend_type = 'MIX'; mxm.inputs["B"].default_value = (0.58,0.80,0.99,1)
clk.new(mm.outputs["Value"], mxm.inputs["Factor"]); clk.new(rl.outputs["Image"], mxm.inputs["A"])
gl = cns.new("CompositorNodeGlare")
for opt in ('Fog Glow', 'Bloom', 'FOG_GLOW'):
    try: gl.inputs["Type"].default_value = opt; break
    except Exception: pass
gl.inputs["Threshold"].default_value = 0.88; gl.inputs["Strength"].default_value = 0.40; gl.inputs["Size"].default_value = 0.65
clk.new(mxm.outputs["Result"], gl.inputs["Image"])
g_out = cns.new("NodeGroupOutput"); clk.new(gl.outputs["Image"], g_out.inputs["Image"])

# Render 2 preview stills (frame 45 `心にも、ほら` & frame 165 `虹が かかるよ`) to inspect interior + 3D ring!
sc.render.image_settings.media_type = 'IMAGE'; sc.render.image_settings.file_format = 'PNG'
for pf in (45, 165):
    sc.frame_set(pf)
    sc.render.filepath = os.path.join(OUT_DIR, f"airship_v8_prev_{pf}.png")
    bpy.ops.render.render(write_still=True)

print("V8_AIRSHIP_INTERIOR_AND_3D_RING_PREVIEWS_DONE | ORIG:", ORIG_SCENE)
