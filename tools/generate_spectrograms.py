#!/usr/bin/env python3
"""Generate fixed-scale channel spectrogram thumbnails for the demo page."""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import numpy as np
import soundfile as sf
from scipy import signal


METHOD_FILES = ("origin.wav", "sdedit.wav", "audioeditor.wav", "smartdj.wav", "ours.wav")
CHANNEL_NAMES = {
    1: ("Mono",),
    2: ("L", "R"),
    4: ("W", "Y", "Z", "X"),
}

DB_MIN = -80.0
DB_MAX = 0.0
FREQ_MAX_HZ = 8000
NPERSEG = 1024
NOVERLAP = 768


def read_audio(path: Path) -> tuple[np.ndarray, int]:
    data, sample_rate = sf.read(path, always_2d=True, dtype="float32")
    return data, int(sample_rate)


def channel_spectrogram(samples: np.ndarray, sample_rate: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    nperseg = min(NPERSEG, max(64, len(samples)))
    noverlap = min(NOVERLAP, nperseg // 2)
    freqs, times, stft = signal.stft(
        samples,
        fs=sample_rate,
        window="hann",
        nperseg=nperseg,
        noverlap=noverlap,
        boundary=None,
        padded=False,
    )
    keep = freqs <= FREQ_MAX_HZ
    magnitude = np.maximum(np.abs(stft[keep]), 1e-8)
    db = 20.0 * np.log10(magnitude)
    return freqs[keep], times, np.clip(db, DB_MIN, DB_MAX)


def plot_spectrogram(wav_path: Path, out_path: Path) -> None:
    data, sample_rate = read_audio(wav_path)
    channel_count = data.shape[1]
    channel_names = CHANNEL_NAMES.get(channel_count, tuple(f"Ch {i + 1}" for i in range(channel_count)))

    height = 1.05 * channel_count + 0.35
    fig, axes = plt.subplots(
        channel_count,
        1,
        figsize=(3.7, height),
        dpi=120,
        sharex=True,
        constrained_layout=True,
    )
    if channel_count == 1:
        axes = [axes]

    fig.patch.set_facecolor("#111827")
    duration = max(len(data) / sample_rate, 0.01)

    for index, axis in enumerate(axes):
        freqs, times, db = channel_spectrogram(data[:, index], sample_rate)
        extent = [
            float(times[0]) if len(times) else 0.0,
            float(times[-1]) if len(times) else duration,
            0.0,
            FREQ_MAX_HZ / 1000.0,
        ]
        axis.imshow(
            db,
            aspect="auto",
            origin="lower",
            extent=extent,
            cmap="magma",
            vmin=DB_MIN,
            vmax=DB_MAX,
            interpolation="nearest",
        )
        axis.set_facecolor("#111827")
        axis.set_ylim(0, FREQ_MAX_HZ / 1000.0)
        axis.set_yticks([0, 4, 8])
        axis.tick_params(colors="#cbd5e1", labelsize=6, length=2, pad=1)
        axis.set_ylabel(channel_names[index], color="#f8fafc", fontsize=7, rotation=0, labelpad=10, va="center")
        for spine in axis.spines.values():
            spine.set_color("#334155")
            spine.set_linewidth(0.6)

    axes[-1].set_xlabel("Time (s)", color="#cbd5e1", fontsize=6, labelpad=1)
    axes[0].text(
        0.995,
        1.03,
        f"{DB_MIN:.0f}..{DB_MAX:.0f} dB",
        transform=axes[0].transAxes,
        ha="right",
        va="bottom",
        color="#cbd5e1",
        fontsize=6,
    )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(out_path, facecolor=fig.get_facecolor(), bbox_inches="tight", pad_inches=0.03)
    plt.close(fig)


def iter_wavs(audio_root: Path, section: str | None, sample: str | None):
    sections = [audio_root / section] if section else sorted(p for p in audio_root.iterdir() if p.is_dir())
    for section_dir in sections:
        if not section_dir.exists():
            continue
        samples = [section_dir / sample] if sample else sorted(p for p in section_dir.iterdir() if p.is_dir())
        for sample_dir in samples:
            if not sample_dir.exists():
                continue
            for method_file in METHOD_FILES:
                wav_path = sample_dir / method_file
                if wav_path.exists():
                    yield wav_path


def output_path_for(wav_path: Path, audio_root: Path, output_root: Path) -> Path:
    relative = wav_path.relative_to(audio_root).with_suffix(".png")
    return output_root / relative


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio-root", type=Path, default=Path("assets/audios"))
    parser.add_argument("--output-root", type=Path, default=Path("assets/spectrograms"))
    parser.add_argument("--section")
    parser.add_argument("--sample")
    parser.add_argument("--clean", action="store_true", help="Delete the output root before regenerating.")
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    if args.clean and args.output_root.exists():
        shutil.rmtree(args.output_root)

    wav_paths = list(iter_wavs(args.audio_root, args.section, args.sample))
    if args.limit:
        wav_paths = wav_paths[: args.limit]

    for index, wav_path in enumerate(wav_paths, start=1):
        out_path = output_path_for(wav_path, args.audio_root, args.output_root)
        plot_spectrogram(wav_path, out_path)
        print(f"[{index}/{len(wav_paths)}] {wav_path} -> {out_path}")

    print(f"Generated {len(wav_paths)} spectrograms in {args.output_root}")


if __name__ == "__main__":
    main()
