"""Render 18 targeted V11 QA frames (2x 3x3 contact sheets) verifying EVERY V11 fix & new feature:
- 00:02 Pre-Roll (Amiens伊甸 / Gemini 4 Neon, removed 开源/同人/手书/叠甲)
- 00:51 & 03:02 Pillar-Free Pure Blue-White Crystal
- 01:56 M14 Brand-New Anemone Chorus HUD (zero repetition with 00:52)
- 01:59 M15 1:1 Crisp V8 Japanese + HeiTi CN/EN Airship Ribbon + Dark Ultramarine BR HUD
- 03:40–03:53.5 ALL 3 External Mini-Theaters (Dragon 300GB, Custom PC "你以为呢，大哥", Neon Cat Victory SSS+)
- 03:55 / 03:59 / 04:06 / 04:08 Frosted Semi-Opaque Credits Roll (普遍体·Nemophila/Sunflower, Gemini 4 Neon @ Antigravity, ZERO bg/lyric clash!)
- 04:19 M33 Finale Lockup!
"""

from __future__ import annotations

import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from PIL import Image, ImageDraw

STUDIO = Path(__file__).resolve().parent.parent
OUT_DIR = STUDIO / "out"
BUNDLE_DIR = OUT_DIR / "_v11_bundle"
TMP_DIR = OUT_DIR / "_v11_qa_frames"
TMP_DIR.mkdir(parents=True, exist_ok=True)

# Global video timeline timestamps (Pre-Roll = 0..5.0s; Song time = global_sec - 5.0s)
SHEETS = [
    (
        "v11_qa_sheet1_fixes_crystal_airship.jpg",
        [
            (2.5, "PRE 00:02.5 Notice (Amiens/Neon Clean)"),
            (51.2, "M05 00:51.2 Crystal NO-6-Pillars+3HUD"),
            (56.5, "M06 00:56.5 Anemone Bio+Trio LineArt"),
            (116.0, "M14 01:56.0 NEW Anemone Chorus HUD"),
            (121.0, "M15 02:01.0 Airship 1:1 JP+HeiTi+DarkHUD"),
            (122.5, "M15 02:02.5 Airship Ribbon Mid Scroll"),
            (182.0, "M23 03:02.0 Eclipse Crystal NO-Pillars"),
            (198.0, "M25 03:18.0 Night Airship White BR HUD"),
            (221.2, "M29A 03:41.2 Theater 1: Dragon 300GB (Early)"),
        ],
    ),
    (
        "v11_qa_sheet2_theaters_credits_finale.jpg",
        [
            (222.8, "M29A 03:42.8 Theater 1: Dragon 300GB (Peak)"),
            (226.8, "M29B 03:46.8 Theater 2: Custom PC Stamp"),
            (228.0, "M29B 03:48.0 Theater 2: WeChat Full Log"),
            (231.5, "M29C 03:51.5 Theater 3: Neon Cat SSS+"),
            (235.8, "M30 03:55.8 Anemone + Frosted Credits"),
            (239.5, "M31 03:59.5 Plane+Frosted+Bottom Lyric"),
            (246.2, "M32 04:06.2 Left L29+Frosted Credits"),
            (248.2, "M32 04:08.2 AI Stack Gemini4Neon+Antigrav"),
            (259.5, "M33 04:19.5 Finale Nemophila/SF+Neon"),
        ],
    ),
]


def render_still(sec: float, label: str) -> tuple[float, str, Path]:
    frame = int(round(sec * 30))
    out_png = TMP_DIR / f"f_{frame:05d}.png"
    cmd = [
        "npx.cmd",
        "remotion",
        "still",
        str(BUNDLE_DIR),
        "GlassSkyFullMV",
        str(out_png),
        f"--frame={frame}",
        "--scale=0.5",
    ]
    res = subprocess.run(cmd, cwd=str(STUDIO), capture_output=True, text=True)
    if res.returncode != 0 or not out_png.exists():
        raise RuntimeError(f"Still frame {frame} failed:\n{res.stdout}\n{res.stderr}")
    return sec, label, out_png


def main() -> None:
    if "--skip-bundle" not in sys.argv:
        print("[BUNDLE] Building V11 bundle...", flush=True)
        res = subprocess.run(
            ["npx.cmd", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE_DIR}"],
            cwd=str(STUDIO),
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            print(res.stdout, res.stderr)
            sys.exit(1)

    all_jobs = [(sec, lbl) for _, items in SHEETS for sec, lbl in items]
    rendered: dict[float, Path] = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futs = [pool.submit(render_still, s, l) for s, l in all_jobs]
        for f in as_completed(futs):
            sec, lbl, p = f.result()
            rendered[sec] = p
            print(f"[STILL OK] {lbl}", flush=True)

    cell_w, cell_h = 640, 360
    for sheet_name, items in SHEETS:
        canvas = Image.new("RGB", (cell_w * 3, cell_h * 3), (8, 16, 32))
        draw = ImageDraw.Draw(canvas)
        for idx, (sec, lbl) in enumerate(items):
            im = Image.open(rendered[sec]).convert("RGB").resize((cell_w, cell_h), Image.LANCZOS)
            r, c = divmod(idx, 3)
            ox, oy = c * cell_w, r * cell_h
            canvas.paste(im, (ox, oy))
            draw.rectangle([ox + 8, oy + 8, ox + 468, oy + 34], fill=(6, 16, 34))
            draw.text((ox + 16, oy + 14), lbl, fill=(210, 240, 255))
        out_jpg = OUT_DIR / sheet_name
        canvas.save(out_jpg, quality=92)
        print(f"[SHEET SAVED] {out_jpg}", flush=True)


if __name__ == "__main__":
    main()
