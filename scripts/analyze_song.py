"""Analyze any song for Remotion MV production:
1. Extract BPM, beat timestamps, onset strengths, and low/mid/high energy envelopes (librosa)
2. Transcribe word-level lyric timestamps (faster-whisper)
3. Export JSON files directly into src/data/{beats,env,lyrics}.json
4. Render an audio waveform & loudness QA overview PNG for visual verification

Usage:
  uv run --project audio-tools python scripts/analyze_song.py path/to/song.mp3 [--lang zh|en|ja] [--model small] [--fps 30] [--no-whisper]
"""

import argparse
import json
import os
import sys
from pathlib import Path

import librosa
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np


def analyze_audio(audio_path: Path, fps: int) -> tuple[dict, dict, np.ndarray, int]:
    y, sr = librosa.load(str(audio_path), sr=22050, mono=True)
    duration = float(librosa.get_duration(y=y, sr=sr))

    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    bpm = float(np.atleast_1d(tempo)[0])
    beats = [round(float(t), 4) for t in librosa.frames_to_time(beat_frames, sr=sr)]

    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    onset_frames = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr)
    onsets = [round(float(t), 4) for t in librosa.frames_to_time(onset_frames, sr=sr)]

    # Per-frame energy bands (rms, low, mid, high) sampled at target video FPS
    total_frames = int(np.ceil(duration * fps))
    hop_length = max(128, int(sr / fps))
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop_length))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
    times = librosa.frames_to_time(np.arange(S.shape[1]), sr=sr, hop_length=hop_length)

    rms_raw = librosa.feature.rms(S=S)[0]
    low_raw = S[(freqs >= 20) & (freqs < 250)].mean(axis=0)
    mid_raw = S[(freqs >= 250) & (freqs < 2000)].mean(axis=0)
    high_raw = S[(freqs >= 2000) & (freqs < 8000)].mean(axis=0)

    def resample_norm(arr: np.ndarray) -> list[float]:
        target_t = np.arange(total_frames) / fps
        interp = np.interp(target_t, times, arr)
        peak = float(np.max(interp)) if np.max(interp) > 1e-9 else 1.0
        return [round(float(v / peak), 4) for v in interp]

    beats_data = {
        "source": audio_path.name,
        "duration": round(duration, 4),
        "fps": fps,
        "totalFrames": total_frames,
        "bpm": round(bpm, 2),
        "beats": beats,
        "onsets": onsets,
    }
    env_data = {
        "fps": fps,
        "rms": resample_norm(rms_raw),
        "low": resample_norm(low_raw),
        "mid": resample_norm(mid_raw),
        "high": resample_norm(high_raw),
    }
    return beats_data, env_data, y, sr


def transcribe_lyrics(audio_path: Path, model_size: str, lang: str | None) -> list[dict]:
    from faster_whisper import WhisperModel

    y16, _ = librosa.load(str(audio_path), sr=16000, mono=True)
    y16 = y16.astype(np.float32)

    def run_on(device: str, compute_type: str) -> list[dict]:
        model = WhisperModel(model_size, device=device, compute_type=compute_type)
        segments, info = model.transcribe(
            y16,
            language=lang,
            word_timestamps=True,
            vad_filter=False,
            condition_on_previous_text=False,
        )
        print(f"[Whisper] device={device} detected_lang={info.language} prob={info.language_probability:.2f}")
        out = []
        for seg in segments:
            words = []
            for w in (seg.words or []):
                words.append({
                    "w": w.word.strip(),
                    "s": round(float(w.start), 3),
                    "e": round(float(w.end), 3),
                })
            out.append({
                "start": round(float(seg.start), 3),
                "end": round(float(seg.end), 3),
                "text": seg.text.strip(),
                "words": words,
            })
        return out

    try:
        return run_on("cuda", "float16")
    except Exception as e:
        print(f"[Whisper] CUDA fallback to CPU ({e})")
        return run_on("cpu", "int8")


def save_qa_plot(y: np.ndarray, sr: int, beats: list[float], out_png: Path) -> None:
    t = np.linspace(0, len(y) / sr, len(y))
    fig, ax = plt.subplots(figsize=(14, 3.2), dpi=130)
    ax.plot(t, y, color="#38bdf8", linewidth=0.4, alpha=0.85)
    for b in beats[::4]:
        ax.axvline(b, color="#f97316", alpha=0.35, linewidth=0.7)
    ax.set_facecolor("#0b0f1a")
    fig.patch.set_facecolor("#0b0f1a")
    ax.set_title("Audio Waveform & Bar Beats QA", color="#e2e8f0")
    ax.set_xlabel("Time (s)", color="#94a3b8")
    ax.set_ylabel("Amplitude", color="#94a3b8")
    ax.tick_params(colors="#94a3b8")
    ax.set_ylim(-1.05, 1.05)
    plt.tight_layout()
    plt.savefig(out_png)
    plt.close(fig)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("audio", type=Path, help="Input song file (mp3/wav/flac/m4a)")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--lang", type=str, default=None, help="Language code e.g. zh, en, ja")
    parser.add_argument("--model", type=str, default="small", help="faster-whisper model size")
    parser.add_argument("--no-whisper", action="store_true", help="Skip lyric transcription")
    parser.add_argument("--out-dir", type=Path, default=Path("src/data"))
    args = parser.parse_args()

    if not args.audio.exists():
        print(f"ERROR: Audio file not found: {args.audio}", file=sys.stderr)
        sys.exit(1)

    args.out_dir.mkdir(parents=True, exist_ok=True)
    beats_data, env_data, y, sr = analyze_audio(args.audio, args.fps)

    (args.out_dir / "beats.json").write_text(json.dumps(beats_data, ensure_ascii=False, indent=2), encoding="utf-8")
    (args.out_dir / "env.json").write_text(json.dumps(env_data, ensure_ascii=False), encoding="utf-8")
    save_qa_plot(y, sr, beats_data["beats"], args.out_dir / "audio_qa.png")
    print(f"[Audio] duration={beats_data['duration']}s bpm={beats_data['bpm']} beats={len(beats_data['beats'])}")

    if not args.no_whisper:
        lyrics = transcribe_lyrics(args.audio, args.model, args.lang)
        (args.out_dir / "lyrics.json").write_text(json.dumps(lyrics, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[Lyrics] segments={len(lyrics)} saved to {args.out_dir / 'lyrics.json'}")


if __name__ == "__main__":
    main()
