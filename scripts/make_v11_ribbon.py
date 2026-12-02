"""Regenerate `public/assets/gen/airship_lyric_ribbon_L13.png` for V11 with EXACT 1:1 Cylinder Aspect Ratio!
- Cylinder geometry: R = 12.2m (circumference = 76.655m), H = 2.555m -> Aspect ratio = EXACTLY 30.00 : 1!
- Texture canvas: 7680 x 256 -> Aspect ratio = EXACTLY 30.00 : 1 -> 1.000x ZERO horizontal squishing/flattening!
- Japanese main lyric (`心にも、  ほら   虹が  かかるよ`): V8 exact `simsun.ttc` serif with luminous cyan glow stroke!
- Chinese & English subtitles / orbital tags: crisp bold HeiTi (`msyhbd.ttc`)!
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

STUDIO = Path(__file__).resolve().parent.parent
OUT_PNG = STUDIO / "public" / "assets" / "gen" / "airship_lyric_ribbon_L13.png"
OUT_CHECK = STUDIO / "out" / "v11_ribbon_font_check.jpg"

W, H = 7680, 256
im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dr = ImageDraw.Draw(im)

# Translucent deep cobalt-glass ribbon band + luminous cyan trim borders
dr.rectangle([0, 18, W, H - 18], fill=(7, 20, 48, 182))
dr.rectangle([0, 18, W, 26], fill=(125, 211, 252, 245))
dr.rectangle([0, H - 26, W, H - 18], fill=(125, 211, 252, 245))

# Ruler graduation ticks along upper/lower edges
for x in range(48, W, 160):
    dr.rectangle([x, 28, x + 4, 42], fill=(186, 230, 253, 185))
    dr.rectangle([x, H - 42, x + 4, H - 28], fill=(186, 230, 253, 145))

# Fonts:
# - Japanese: exact V8 `simsun.ttc` (natural 1:1 square proportions!)
# - Chinese & English: crisp bold HeiTi (`msyhbd.ttc`, fallback `simhei.ttf`)
fp_jp = "C:/Windows/Fonts/simsun.ttc"
fp_hei = "C:/Windows/Fonts/msyhbd.ttc" if Path("C:/Windows/Fonts/msyhbd.ttc").exists() else "C:/Windows/Fonts/simhei.ttf"

f_jp = ImageFont.truetype(fp_jp, 114)
f_cn = ImageFont.truetype(fp_hei, 40)
f_en = ImageFont.truetype(fp_hei, 30)

jp = "心にも、   ほら    虹が   かかるよ"
cn = "连心底深处   看啊   也架起了一道彩虹    //    HARI NO SORA · L13"

# Center Japanese main lyric across the 110° camera-facing front arc (`u=0.5` -> `x=3840`)
bbox = dr.textbbox((0, 0), jp, font=f_jp, stroke_width=2)
tw = bbox[2] - bbox[0]
sx = (W - tw) // 2
dr.text((sx, 40), jp, font=f_jp, fill=(250, 253, 255, 255), stroke_width=3, stroke_fill=(56, 189, 248, 225))
dr.text((sx, 40), jp, font=f_jp, fill=(255, 255, 255, 255), stroke_width=1, stroke_fill=(255, 255, 255, 255))

# Center Chinese + English subtitle in crisp bold HeiTi
cb = dr.textbbox((0, 0), cn, font=f_cn, stroke_width=1)
cw = cb[2] - cb[0]
dr.text(((W - cw) // 2, 168), cn, font=f_cn, fill=(218, 244, 255, 252), stroke_width=1, stroke_fill=(10, 32, 74, 220))

# Repeating crisp HeiTi English orbital telemetry along back/sides of ring
for tx, label in [
    (680, "GLASS SKY // ORBITAL RING · 01:54"),
    (1760, "ALT 18,400M // RAINBOW ARCH · L13"),
    (5280, "GLASS SKY // ORBITAL RING · 01:54"),
    (6360, "ALT 18,400M // RAINBOW ARCH · L13"),
]:
    dr.text((tx, 108), label, font=f_en, fill=(148, 220, 255, 220))

im.save(OUT_PNG)

# Save readable center crop preview over deep cobalt backing
crop = im.crop((W // 2 - 1400, 0, W // 2 + 1400, H))
bg = Image.new("RGB", crop.size, (24, 64, 128))
bg.paste(crop, (0, 0), crop)
bg.save(OUT_CHECK, quality=92)
print(f"V11_RIBBON_1TO1_OK | size={im.size} | jp_width={tw}px | cn_width={cw}px")
