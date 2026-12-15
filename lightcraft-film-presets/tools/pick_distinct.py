#!/usr/bin/env python3
"""Escolhe as K variações mais diferentes entre si numa pasta de presets XMP.

Aplica cada preset a uma foto pequena, mede a diferença visual entre os resultados
e agrupa por k-medoids; cada grupo é representado pelo preset mais central.

Uso: python3 -I tools/pick_distinct.py FOTO.jpg PASTA_XMP [K=4]
"""
import glob
import itertools
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "preview"))
import render_preview as R  # noqa: E402


def feat(a):
    l = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    return np.stack([l * 1.6, a[..., 0] - a[..., 1], a[..., 2] - (a[..., 0] + a[..., 1]) / 2], -1)


def pick(photo, folder, k=4):
    img = Image.open(photo).convert("RGB").resize((180, 320), Image.LANCZOS)
    small = np.asarray(img, dtype=np.float32) / 255.0
    files = sorted(glob.glob(os.path.join(folder, "*.xmp")))
    fs = [feat(R.apply_preset(small, R.load_xmp(f), grain=False)) for f in files]
    n = len(files)
    D = np.zeros((n, n))
    for i, j in itertools.combinations(range(n), 2):
        D[i, j] = D[j, i] = np.sqrt(((fs[i] - fs[j]) ** 2).mean())
    rng, best = np.random.default_rng(1), None
    for _ in range(200):
        med = list(rng.choice(n, k, replace=False))
        for _ in range(20):
            lab = np.argmin(D[:, med], axis=1)
            new = []
            for g in range(k):
                idx = np.where(lab == g)[0]
                new.append(idx[np.argmin(D[np.ix_(idx, idx)].sum(1))] if len(idx) else med[g])
            if new == med:
                break
            med = new
        cost = D[:, med].min(1).sum()
        if best is None or cost < best[0]:
            best = (cost, sorted(med), np.argmin(D[:, sorted(med)], axis=1))
    _, med, lab = best
    for g, m in enumerate(med):
        members = [os.path.basename(files[i])[:-4] for i in range(n) if lab[i] == g]
        print(f"grupo {g + 1}: {os.path.basename(files[m])[:-4]}  (parecidos: {', '.join(members)})")


if __name__ == "__main__":
    pick(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 4)
