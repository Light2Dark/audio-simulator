"""Reduce Hannover archives to per-placement power spectra for offline builds."""

import argparse
from pathlib import Path
from zipfile import ZipFile

import numpy as np

from .catalog import PROFILES
from .generate import DOWNLOADS, Curve, power


def extract(directory: Path) -> None:
    spectra: dict[str, Curve] = {}
    for path in sorted(directory.glob("*.zip")):
        with ZipFile(path) as archive:
            names = {Path(name).name: name for name in archive.namelist()}
            for profile in PROFILES.values():
                for first in profile.isolation.values():
                    if first not in names:
                        continue
                    if first in spectra:
                        raise ValueError(f"Duplicate archive for {first}")
                    if archive.read(names[first]) != (DOWNLOADS / "isolation" / first).read_bytes():
                        raise ValueError(f"Unexpected first placement for {first}")
                    repeats = []
                    for index in range(2, 6):
                        name = first.replace("Measurement1", f"Measurement{index}")
                        # Dolby changes the transparency filename after the first placement.
                        name = name.replace("_TP_", "_TransparencyMode_")
                        with archive.open(names[name]) as stream:
                            repeats.append(power(stream))
                    spectra[first] = np.stack(repeats)
    expected = {name for p in PROFILES.values() for name in p.isolation.values()}
    if missing := expected - spectra.keys():
        raise ValueError(f"Missing archives for {missing}")
    np.savez_compressed(
        DOWNLOADS / "isolation/stereo-placements.npz", allow_pickle=False, **spectra
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    extract(parser.parse_args().directory)
