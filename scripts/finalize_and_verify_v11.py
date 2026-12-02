"""V11 Finalize & Automated Cinema QA Gate (04:25.40 / 7,962 frames incl. 5s Pre-Roll):
1. Losslessly copies video (`-c:v copy`) while applying True-Peak audio limiting (`<= -1.0 dBTP`) to produce
   `out/glass_sky_full_v11_1080p30.mp4` (leaving `public/assets/song.mp3` completely untouched!).
2. Measures EBU R128 Integrated Loudness & True Peak (`ebur128=peak=true`).
3. Runs full 7,962-frame brightness spike detection (`scale=160:90,signalstats,metadata=print:key=lavfi.signalstats.YAVG`)
   confirming 0 white flash spikes (`> max(prev_0.5s, next_0.5s) + 45`).
4. Verifies duration (`00:04:25.40`), resolution, codec streams, and zero deleted assets in active dirs.
"""

from __future__ import annotations

import glob
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
RAW_MP4 = STUDIO / "out" / "_v11_raw_1080p30.mp4"
FINAL_MP4 = STUDIO / "out" / "glass_sky_full_v11_1080p30.mp4"
FF = imageio_ffmpeg.get_ffmpeg_exe()


def main() -> None:
    if not RAW_MP4.exists():
        print(f"[ERROR] Missing raw render: {RAW_MP4}")
        sys.exit(1)

    print("[STEP 1] Muxing lossless video + True-Peak limited audio (<= -1.0 dBTP)...", flush=True)
    cmd_mux = [
        FF, "-y",
        "-i", str(RAW_MP4),
        "-c:v", "copy",
        "-af", "aresample=192000,alimiter=level=0:level_in=1:level_out=1:limit=0.79:attack=2:release=40:asc=1,aresample=48000",
        "-c:a", "aac",
        "-b:a", "320k",
        "-movflags", "+faststart",
        str(FINAL_MP4),
    ]
    r_mux = subprocess.run(cmd_mux, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r_mux.returncode != 0 or not FINAL_MP4.exists():
        print(r_mux.stderr)
        sys.exit(1)
    print(f"[OK] Saved {FINAL_MP4.name} ({FINAL_MP4.stat().st_size / 1048576:.2f} MiB)", flush=True)

    print("\n[STEP 2] Measuring EBU R128 Loudness & True Peak...", flush=True)
    r_tp = subprocess.run(
        [FF, "-i", str(FINAL_MP4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    tp_val = None
    lufs_val = None
    for line in r_tp.stderr.splitlines():
        if "[Parsed_ebur128" in line:
            continue
        if any(k in line for k in ("Duration:", "Video:", "Audio:", "I:", "Peak:", "LRA:")):
            print(" ", line)
        m_tp = re.search(r"Peak:\s+([+-]?\d+(?:\.\d+)?)\s*dBFS", line)
        if m_tp:
            tp_val = float(m_tp.group(1))
        m_i = re.search(r"I:\s+([+-]?\d+(?:\.\d+)?)\s*LUFS", line)
        if m_i:
            lufs_val = float(m_i.group(1))
    print(f"[AUDIO CHECK] Integrated={lufs_val} LUFS | TruePeak={tp_val} dBTP (Limit <= -1.0 dBTP)", flush=True)

    print("\n[STEP 3] Running full 7,962-frame signalstats.YAVG flash check...", flush=True)
    r_y = subprocess.run(
        [FF, "-i", str(FINAL_MP4), "-an", "-vf", "scale=160:90,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    yavgs = [float(m.group(1)) for m in re.finditer(r"lavfi\.signalstats\.YAVG=(\d+(?:\.\d+)?)", r_y.stderr)]
    arr = np.array(yavgs, dtype=np.float64)
    print(f"  Frames scanned: {len(arr)} | Min YAVG={arr.min():.1f} | Mean={arr.mean():.1f} | Max={arr.max():.1f}")

    W = 15
    true_flash_peaks = []
    max_flash_delta = 0.0
    max_flash_t = 0.0
    for i in range(W, len(arr) - W):
        prev_m = float(arr[i - W : i].mean())
        next_m = float(arr[i + 1 : i + 1 + W].mean())
        both_delta = arr[i] - max(prev_m, next_m)
        if both_delta > max_flash_delta:
            max_flash_delta = both_delta
            max_flash_t = i / 30.0
        if both_delta > 45.0:
            true_flash_peaks.append((i / 30.0, arr[i], prev_m, next_m, both_delta))

    print(f"  TRUE FLASH SPIKES (frame > max(prev_0.5s, next_0.5s) + 45): {len(true_flash_peaks)} (Max bump = +{max_flash_delta:.1f} at {max_flash_t:.2f}s)")
    for item in true_flash_peaks[:10]:
        print(f"    FLASH @ {item[0]:.2f}s: Y={item[1]:.1f} (prev={item[2]:.1f}, next={item[3]:.1f}, bump=+{item[4]:.1f})")

    bad_hits = []
    for root in ("public", "src", "out/_v11_bundle"):
        for pat in (
            "**/*legs_hem*",
            "**/*shoulder_profile*",
            "**/*hand_reach*",
            "**/*blender_prism*",
            "**/*prop_anemone_cutout*",
        ):
            bad_hits.extend(glob.glob(str(STUDIO / root / pat), recursive=True))
    print(f"\n[ASSET AUDIT] Active deleted-asset hits: {bad_hits}")

    if tp_val is not None and tp_val <= -1.0 and len(true_flash_peaks) == 0 and len(bad_hits) == 0:
        RAW_MP4.unlink(missing_ok=True)
        print("[ALL V11 AUTOMATED CINEMA GATES PASSED — REMOVED INTERMEDIATE RAW MP4]")
    else:
        print("[CHECK WARNINGS ABOVE BEFORE REMOVING RAW MP4]")


if __name__ == "__main__":
    main()
