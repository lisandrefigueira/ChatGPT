#!/usr/bin/env python3
"""Antes/depois: aplica um DNG de preset original e o XMP melhorado na mesma foto.

Uso: python3 -I compare_preview.py FOTO.jpg SAIDA.jpg ORIGINAL.dng:MELHORADO.xmp [...]
"""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import render_preview as R  # noqa: E402
import tame_presets as T  # noqa: E402


def main(photo, out, pairs):
    src = np.asarray(Image.open(photo).convert("RGB"), dtype=np.float32) / 255.0
    tiles = []
    for pair in pairs:
        dng, xmp = pair.split(":")
        name = R.load_xmp(xmp)["_name"]
        a = R.apply_preset(src, T.read_dng(dng), grain=True)
        b = R.apply_preset(src, R.load_xmp(xmp), grain=True)
        tiles.append(R.tile(a, name, 300, "original"))
        tiles.append(R.tile(b, name, 300, "melhorado"))
    R.sheet(tiles, 6, gap=8).save(out, quality=92)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
