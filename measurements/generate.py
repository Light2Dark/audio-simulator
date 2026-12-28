"""Compile the measurement catalog and aligned FIR bank."""

import argparse
import json
from pathlib import Path
from typing import IO
from zipfile import ZipFile

import numpy as np
from numpy.typing import NDArray
from scipy.io import loadmat
from scipy.ndimage import gaussian_filter1d
from scipy.signal import firwin2

from .catalog import PROFILES, Profile

ROOT = Path(__file__).resolve().parents[1]
DOWNLOADS = ROOT / "public/downloads"
GRID = np.geomspace(20, 20000, 241)
RATE = 48000
TAPS = 8193
FIT_SAMPLE_HZ = 125
type Curve = NDArray[np.float64]


def response(source: str, model: str) -> Curve:
    path = DOWNLOADS / "tuning" / source / (model + ".csv")
    freq, db = np.loadtxt(path, skiprows=1, delimiter=",").T
    if not np.all(np.diff(freq) > 0):
        raise ValueError(f"Invalid frequency grid in {path}")
    curve = gaussian_filter1d(np.interp(GRID, freq, db), 4)
    return curve - curve[(GRID >= 300) & (GRID <= 1500)].mean()


def tuning(profile: Profile) -> Curve:
    if profile.measurement is None:
        raise ValueError(f"Missing playback measurement for {profile.name}")
    measured = response(profile.source, profile.measurement)
    if profile.bridge is None:
        return measured
    bridge = PROFILES[profile.bridge]
    if bridge.measurement is None:
        raise ValueError(f"Missing bridge measurement for {bridge.name}")
    return (
        response(bridge.source, bridge.measurement)
        + measured
        - response(profile.source, bridge.measurement)
    )


def power(file: IO[bytes]) -> Curve:
    mat = loadmat(file, simplify_cells=True, spmatrix=False)["matWin"]
    ears = np.hstack([mat["Left"], mat["Right"]])
    if ears.shape != (4801, 144) or not np.isclose(mat["Fs"], RATE):
        raise ValueError("Expected 72 directions per ear at 48 kHz")
    spectra = abs(np.fft.rfft(ears, axis=0)) ** 2
    return np.stack([spectra[:, :72].mean(axis=1), spectra[:, 72:].mean(axis=1)])


def isolation_curves() -> dict[str, Curve]:
    folder = DOWNLOADS / "isolation"
    sessions = []
    with ZipFile(folder / "KEMAR_HRTF_no_headphone.zip") as archive:
        for name in archive.namelist():
            with archive.open(name) as stream:
                sessions.append(power(stream))
    baseline = np.mean(sessions, axis=0)
    curves = {}
    with np.load(folder / "stereo-placements.npz") as repeats:
        for key, profile in PROFILES.items():
            for mode, filename in profile.isolation.items():
                with (folder / filename).open("rb") as stream:
                    fits = np.concatenate([power(stream)[None, ...], repeats[filename]])
                if fits.shape != (5, *baseline.shape) or not np.isfinite(fits).all():
                    raise ValueError(f"Invalid placements for {filename}")
                variants = [np.median(fits, axis=0), *fits]
                bins = np.fft.rfftfreq(4801, 1 / RATE)
                for index, variant in enumerate(variants):
                    ratio = 10 * np.log10(variant / baseline)
                    db = np.stack([np.interp(GRID, bins, ear) for ear in ratio])
                    suffix = f"-{index}" if index else ""
                    curves[f"{key}-{mode}{suffix}"] = gaussian_filter1d(db, 3).clip(-50, 6)
    return curves


def kernel(db: Curve) -> NDArray[np.float32]:
    gain = 10 ** (db / 20)
    taps = firwin2(TAPS, np.r_[0, GRID, RATE // 2], np.r_[gain[0], gain, gain[-1]], fs=RATE)
    if not np.isfinite(taps).all():
        raise ValueError("Invalid filter coefficients")
    return taps.astype("<f4")


def realized(taps: NDArray[np.float32]) -> Curve:
    size = 131072
    magnitude = abs(np.fft.rfft(taps.astype(float), size))
    return 20 * np.log10(np.interp(GRID, np.fft.rfftfreq(size, 1 / RATE), magnitude))


def isolation_kernel(db: Curve) -> NDArray[np.float32]:
    # Compensate for window smoothing without adding more filter delay.
    target = db.copy()
    for _ in range(2):
        target += db - realized(kernel(target))
    return kernel(target)


def matched_kernel(db: Curve) -> NDArray[np.float32]:
    taps = kernel(db)
    # Equal energy per log-frequency bin approximates pink-noise playback.
    power_ratio = np.mean(10 ** (realized(taps) / 10))
    matched = (taps / np.sqrt(power_ratio)).astype("<f4")
    if abs(np.mean(10 ** (realized(matched) / 10)) - 1) > 1e-6:
        raise ValueError("Playback filter level mismatch")
    if abs(realized(matched) + 10 * np.log10(power_ratio) - db).max() > 0.75:
        raise ValueError("Playback filter response mismatch")
    return matched


def generate() -> dict[Path, bytes]:
    profiles = {
        key: tuning(profile) for key, profile in PROFILES.items() if profile.measurement is not None
    }
    reference = np.median(list(profiles.values()), axis=0)
    filters = {"flat": kernel(np.zeros_like(GRID))}
    for target, curve in profiles.items():
        for device, base in {**profiles, "unknown": reference}.items():
            delta = np.clip(curve - base, -10, 10)
            filters[f"{target}-{device}"] = matched_kernel(
                delta * np.interp(GRID, [8000, 15000], [1, 0])
            )
    mono_count = len(filters)
    kernels = list(filters.values())
    indices = {key: i for i, key in enumerate(filters)}
    fit_levels: dict[str, list[float]] = {}
    for key, db in isolation_curves().items():
        fit_levels[key] = [round(float(np.interp(FIT_SAMPLE_HZ, GRID, ear)), 1) for ear in db]
        indices[key] = len(kernels)
        for ear in db:
            taps = isolation_kernel(ear)
            error = abs(realized(taps) - ear)
            if not np.isfinite(error).all() or error[GRID >= 50].max() > 0.5:
                raise ValueError(f"{key} exceeds 0.5 dB isolation tolerance above 50 Hz")
            kernels.append(taps)
    tuning_files = sorted(
        path.relative_to(DOWNLOADS / "tuning").as_posix()
        for path in (DOWNLOADS / "tuning").rglob("*.csv")
    )
    catalog = {
        "sampleRate": RATE,
        "taps": TAPS,
        "monoCount": mono_count,
        "tuningFiles": tuning_files,
        "models": {
            key: {
                "name": p.name,
                "tuningConfidence": (
                    None if p.measurement is None else "estimated" if p.bridge else "measured"
                ),
                "isolationConfidence": (
                    None
                    if not p.isolation
                    else "unverified"
                    if p.unverified_isolation
                    else "measured"
                ),
                "modes": list(p.isolation),
                "tuningFile": (
                    f"{p.source}/{p.measurement}.csv" if p.measurement is not None else None
                ),
                "isolation": p.isolation,
                "source": p.source if p.measurement is not None else None,
                "bridge": p.bridge,
            }
            for key, p in PROFILES.items()
        },
        "playbackDevices": {key: PROFILES[key].name for key in profiles},
        "indices": indices,
        "fitSampleHz": FIT_SAMPLE_HZ,
        "fitLevels": fit_levels,
    }
    return {
        ROOT / "src/simulation/catalog.json": (json.dumps(catalog, indent=2) + "\n").encode(),
        ROOT / "public/filters.bin": np.stack(kernels).tobytes(),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    check = parser.parse_args().check
    for path, data in generate().items():
        if check:
            if path.read_bytes() != data:
                raise SystemExit(f"Stale output: {path}")
        else:
            path.write_bytes(data)
