"""Prepare AI-generated illustrations for Remotion MV compositing:
- Optional AI background removal (rembg)
- Auto-trim transparent margins
- Resize within max bounds while preserving aspect ratio
- Save optimized PNG/WebP directly into public/assets/

Usage:
  audio-tools/.venv/Scripts/python.exe scripts/prep_image.py input.png public/assets/char.png --remove-bg --trim --max-size 1600
"""

import argparse
from pathlib import Path
from PIL import Image


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("input", type=Path)
    p.add_argument("output", type=Path)
    p.add_argument("--remove-bg", action="store_true", help="Remove background via rembg")
    p.add_argument("--trim", action="store_true", help="Crop transparent border margins")
    p.add_argument("--max-size", type=int, default=0, help="Resize longest side to <= max-size")
    args = p.parse_args()

    img = Image.open(args.input).convert("RGBA")

    if args.remove_bg:
        from rembg import remove
        img = remove(img)

    if args.trim:
        bbox = img.getbbox()
        if bbox:
            img = img.crop(bbox)

    if args.max_size and max(img.size) > args.max_size:
        img.thumbnail((args.max_size, args.max_size), Image.Resampling.LANCZOS)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    img.save(args.output)
    print(f"[OK] Saved {args.output} ({img.size[0]}x{img.size[1]})")


if __name__ == "__main__":
    main()
