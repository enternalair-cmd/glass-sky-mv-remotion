"""Verify which local audio/media assets listed in `src/data/assets.ts` are present before rendering."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS_TS = ROOT / "src" / "data" / "assets.ts"
PUBLIC_DIR = ROOT / "public"


def main() -> None:
    text = ASSETS_TS.read_text(encoding="utf-8")
    pairs = re.findall(r"(\w+):\s*'([^']+)'", text)
    present, missing = [], []
    for key, rel in pairs:
        if (PUBLIC_DIR / rel).exists():
            present.append((key, rel))
        else:
            missing.append((key, rel))

    print(f"Assets present: {len(present)} / {len(pairs)}")
    if missing:
        print("\nMissing local assets (excluded from Git for copyright/size hygiene):")
        for k, rel in missing:
            print(f"  - [{k}] public/{rel}")
        print("\nNote: Pure-code scenes (PreRoll, CodeButterflyIntro, Anemone SVG, Galgame/VTuber layouts, Credits) run without external media.")
        print("See README.md for Blender 3D regeneration & audio setup instructions.")
    else:
        print("All assets ready! You can run `npm run studio` or `npm run render:full`.")


if __name__ == "__main__":
    main()
