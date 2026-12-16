#!/usr/bin/env python3
"""Aplica os presets XMP a uma foto, de forma aproximada (numpy + Pillow).

NÃO é o motor do Lightcraft/Lightroom: é uma simulação dos mesmos parâmetros
(exposição, contraste, luzes/sombras, curvas, HSL, tonalização, vinheta, grão)
para ter uma ideia do resultado.

Uso: python3 render_preview.py FOTO.jpg PASTA_SAIDA
"""
import glob
import os
import sys
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

NS = {"rdf": "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
      "crs": "http://ns.adobe.com/camera-raw-settings/1.0/"}
CRS = "{http://ns.adobe.com/camera-raw-settings/1.0/}"
RDF = "{http://www.w3.org/1999/02/22-rdf-syntax-ns#}"
BANDS = [("Red", 0), ("Orange", 30), ("Yellow", 60), ("Green", 120),
         ("Aqua", 180), ("Blue", 240), ("Purple", 270), ("Magenta", 300)]
HERE = os.path.dirname(os.path.abspath(__file__))
PRESETS = os.path.join(HERE, "..", "presets")


# ---------------------------------------------------------------- leitura XMP
def load_xmp(path):
    d = ET.parse(path).getroot().find(".//rdf:Description", NS)
    p = {}
    for k, v in d.attrib.items():
        if k.startswith(CRS):
            p[k[len(CRS):]] = v
    for tag in ("ToneCurvePV2012", "ToneCurvePV2012Red", "ToneCurvePV2012Green", "ToneCurvePV2012Blue"):
        el = d.find(f"crs:{tag}", NS)
        if el is not None:
            p[tag] = [tuple(float(n) for n in li.text.split(",")) for li in el.iter(RDF + "li")]
    name = d.find("crs:Name", NS)
    p["_name"] = next(name.iter(RDF + "li")).text
    return p


def num(p, k, default=0.0):
    try:
        return float(p.get(k, default))
    except (TypeError, ValueError):
        return default


# ---------------------------------------------------------------- utilidades
def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def rgb2hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rc = m & (mx == r)
    gc = m & (mx == g) & ~rc
    bc = m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / d[rc]) % 6
    h[gc] = (b - r)[gc] / d[gc] + 2
    h[bc] = (r - g)[bc] / d[bc] + 4
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0)
    return h * 60.0, s, mx


def hsv2rgb(h, s, v):
    h = (h % 360) / 60.0
    i = np.floor(h).astype(int) % 6
    f = h - np.floor(h)
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    r = np.choose(i, [v, q, p, p, t, v])
    g = np.choose(i, [t, v, v, q, p, p])
    b = np.choose(i, [p, p, t, v, v, q])
    return np.stack([r, g, b], -1)


def band_weights(h):
    """Peso de cada faixa de cor (interpolação linear entre os centros)."""
    centers = np.array([c for _, c in BANDS] + [360.0])
    out = {}
    for i, (name, c) in enumerate(BANDS):
        prev_c = centers[i - 1] if i > 0 else centers[-2] - 360
        next_c = centers[i + 1]
        d = ((h - c + 180) % 360) - 180  # distância assinada
        w = np.where(d >= 0, 1 - d / (next_c - c), 1 + d / (c - prev_c))
        out[name] = np.clip(w, 0, 1)
    return out


def curve_lut(pts):
    xs, ys = zip(*pts)
    lut = np.interp(np.arange(256), xs, ys) / 255.0
    k = 9  # suaviza as quinas da interpolação linear
    pad = np.pad(lut, k, mode="edge")
    return np.convolve(pad, np.ones(2 * k + 1) / (2 * k + 1), mode="valid")


def apply_lut(ch, lut):
    return np.interp(np.clip(ch, 0, 1) * 255, np.arange(256), lut)


def fft_blur(a, sigma):
    """Desfoque gaussiano em float via FFT (Pillow não filtra float32)."""
    h, w = a.shape
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.rfftfreq(w)[None, :]
    g = np.exp(-2 * (np.pi ** 2) * (sigma ** 2) * (fx ** 2 + fy ** 2))
    return np.fft.irfft2(np.fft.rfft2(a) * g, s=a.shape).astype(np.float32)


def blur(a, sigma):
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    return np.asarray(img.filter(ImageFilter.GaussianBlur(sigma)), dtype=np.float32) / 255.0


# ---------------------------------------------------------------- motor
def apply_preset(img, p, seed=7, grain=True):
    a = img.astype(np.float32)
    h, w = a.shape[:2]
    scale = max(h, w) / 2000.0

    # balanço de branco incremental (presets vindos de DNG)
    t, ti = num(p, "IncrementalTemperature"), num(p, "IncrementalTint")
    if t or ti:
        a = a.copy()
        a[..., 0] *= 1 + t * 0.0025
        a[..., 2] *= 1 - t * 0.0025
        a[..., 1] *= 1 - ti * 0.0018
        a = np.clip(a, 0, 1)

    # exposição (linear)
    ev = num(p, "Exposure2012")
    if ev:
        lin = np.power(a, 2.2) * (2 ** ev)
        a = np.power(np.clip(lin, 0, 1), 1 / 2.2)

    # pretos/brancos
    blk, wht = num(p, "Blacks2012") / 100, num(p, "Whites2012") / 100
    lo, hi = -0.06 * blk, 1 - 0.06 * wht
    a = (a - lo) / (hi - lo)

    # luzes / sombras
    L = luma(np.clip(a, 0, 1))[..., None]
    a = a + (num(p, "Shadows2012") / 100) * 0.30 * (1 - L) ** 2 * (1 - 0.5 * L)
    a = a + (num(p, "Highlights2012") / 100) * 0.30 * L ** 2 * (0.5 + 0.5 * L)

    # contraste (S em torno do cinza médio)
    c = num(p, "Contrast2012") / 100
    if c:
        x = np.clip(a, 0, 1)
        s = x * x * (3 - 2 * x)
        a = x + (s - x) * c if c > 0 else x + (0.5 + (x - 0.5) * 0.75 - x) * (-c) * 1.0

    # clareza / textura
    for k, sig in (("Clarity2012", 22 * scale), ("Texture", 4 * scale)):
        v = num(p, k) / 100
        if v:
            a = a + (a - blur(a, sig)) * v * (0.7 if k == "Clarity2012" else 0.9)

    a = np.clip(a, 0, 1)
    bw = p.get("ConvertToGrayscale") == "True"

    # saturação / vibrance / HSL
    if not bw:
        hh, ss, vv = rgb2hsv(a)
        sat, vib = num(p, "Saturation") / 100, num(p, "Vibrance") / 100
        ss = np.clip(ss * (1 + sat), 0, 1)
        ss = np.clip(ss * (1 + vib * (1 - ss) * 0.9), 0, 1)
        wts = band_weights(hh)
        dh = ds = dl = 0
        for name, _ in BANDS:
            dh = dh + wts[name] * num(p, f"HueAdjustment{name}") * 0.3
            ds = ds + wts[name] * num(p, f"SaturationAdjustment{name}") / 100
            dl = dl + wts[name] * num(p, f"LuminanceAdjustment{name}") / 100
        ss = np.clip(ss * (1 + ds), 0, 1)
        vv = np.clip(vv + dl * 0.25 * ss, 0, 1)
        a = hsv2rgb(hh + dh, ss, vv)

    # curvas
    if "ToneCurvePV2012" in p:
        lut = curve_lut(p["ToneCurvePV2012"])
        a = apply_lut(a, lut)
    for i, t in enumerate(("Red", "Green", "Blue")):
        k = f"ToneCurvePV2012{t}"
        if k in p:
            a[..., i] = apply_lut(a[..., i], curve_lut(p[k]))

    # P&B: mistura por faixa de cor
    if bw:
        hh, ss, vv = rgb2hsv(np.clip(a, 0, 1))
        wts = band_weights(hh)
        mix = sum(wts[n] * num(p, f"GrayMixer{n}") / 100 for n, _ in BANDS)
        g = luma(a) * (1 + mix * 0.9 * np.clip(ss * 1.6, 0, 1))
        a = np.repeat(np.clip(g, 0, 1)[..., None], 3, -1)

    # tonalização
    L = luma(np.clip(a, 0, 1))[..., None]
    bal = num(p, "SplitToningBalance") / 100
    for hue_k, sat_k, mask in (
        ("SplitToningShadowHue", "SplitToningShadowSaturation", (1 - L) ** 1.5 * (1 - 0.5 * bal)),
        ("SplitToningHighlightHue", "SplitToningHighlightSaturation", L ** 1.5 * (1 + 0.5 * bal)),
    ):
        sv = num(p, sat_k) / 100
        if sv:
            tint = hsv2rgb(np.array(num(p, hue_k)), np.array(1.0), np.array(1.0))
            a = a + (tint - 0.5) * sv * 0.55 * mask

    # vinheta
    va = num(p, "PostCropVignetteAmount") / 100
    if va:
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / 1.414
        m = np.clip((r - 0.35) / 0.65, 0, 1)
        m = m * m * (3 - 2 * m)
        a = a * (1 + va * 0.55 * m[..., None]) if va < 0 else a + (1 - a) * va * 0.4 * m[..., None]

    # grão
    amt = num(p, "GrainAmount") / 100
    if grain and amt:
        rng = np.random.default_rng(seed)
        size = num(p, "GrainSize", 25) / 100
        rough = num(p, "GrainFrequency", 50) / 100
        sigma = (0.5 + size * 2.4) * scale
        n = rng.standard_normal((h, w)).astype(np.float32)
        nb = fft_blur(n, sigma)
        nb /= nb.std() + 1e-6
        n = nb * (1 - 0.35 * rough) + (n / (n.std() + 1e-6)) * 0.35 * rough * 0.6
        Lm = luma(np.clip(a, 0, 1))
        mask = 0.45 + 0.55 * 4 * Lm * (1 - Lm)
        a = a + (n * mask * amt * 0.16)[..., None]
        if not bw:
            c3 = rng.standard_normal((h, w, 3)).astype(np.float32)
            c3 = np.stack([fft_blur(c3[..., i], sigma) for i in range(3)], -1)
            c3 /= c3.std() + 1e-6
            a = a + c3 * (mask * amt * 0.035)[..., None]
    return np.clip(a, 0, 1)


# ---------------------------------------------------------------- montagem
def font(sz, bold=False):
    f = "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf" % ("-Bold" if bold else "")
    return ImageFont.truetype(f, sz)


def tile(arr, label, width, sub=None):
    im = Image.fromarray((arr * 255 + 0.5).astype(np.uint8))
    r = width / im.width
    im = im.resize((width, int(im.height * r)), Image.LANCZOS)
    pad = 56
    out = Image.new("RGB", (width, im.height + pad), (24, 24, 24))
    out.paste(im, (0, pad))
    d = ImageDraw.Draw(out)
    d.text((10, 8), label, font=font(17, True), fill=(235, 235, 235))
    if sub:
        d.text((10, 31), sub, font=font(13), fill=(150, 150, 150))
    return out


def sheet(tiles, cols, gap=10):
    w, h = tiles[0].size
    rows = (len(tiles) + cols - 1) // cols
    rh = max(t.height for t in tiles)
    S = Image.new("RGB", (cols * w + (cols + 1) * gap, rows * rh + (rows + 1) * gap), (12, 12, 12))
    for i, t in enumerate(tiles):
        S.paste(t, (gap + (i % cols) * (w + gap), gap + (i // cols) * (rh + gap)))
    return S


def main(photo, outdir):
    os.makedirs(outdir, exist_ok=True)
    src = np.asarray(Image.open(photo).convert("RGB"), dtype=np.float32) / 255.0
    print("foto:", src.shape)

    # 1) todos os looks no grão nativo, em miniatura
    native = [
        ("Kodak/Kodak_Portra_160_Grao100.xmp", "100"),
        ("Kodak/Kodak_Portra_400_Grao400.xmp", "400"),
        ("Kodak/Kodak_Gold_200_Grao100.xmp", "100"),
        ("Kodak/Kodak_Ektar_100_Grao100.xmp", "100"),
        ("Kodak/Kodak_Ultramax_400_Grao400.xmp", "400"),
        ("Agfa/Agfa_Vista_200_Grao100.xmp", "100"),
        ("Fuji/Fuji_Superia_400_Grao400.xmp", "400"),
        ("Kodak/Kodak_Tri-X_400_PeB_Grao400.xmp", "400"),
    ]
    tiles = [tile(src, "Original", 440, "sem preset")]
    for f, iso in native:
        p = load_xmp(os.path.join(PRESETS, f))
        res = apply_preset(src, p)
        tiles.append(tile(res, p["_name"].replace("Grão", "grão"), 440, os.path.basename(f)))
        Image.fromarray((res * 255 + 0.5).astype(np.uint8)).save(
            os.path.join(outdir, "full_" + os.path.basename(f).replace(".xmp", ".jpg")), quality=90)
        print("ok", p["_name"])
    sheet(tiles, 3).save(os.path.join(outdir, "contact_sheet_looks.jpg"), quality=92)

    # 2) comparação de grão em recorte 100% (cabeça do cão)
    H, W = src.shape[:2]
    y0, x0, sz = int(H * 0.14), int(W * 0.17), 520
    crop = lambda a: a[y0:y0 + sz, x0:x0 + sz]
    rows = []
    for look in ("Kodak/Kodak_Portra_400", "Agfa/Agfa_Vista_200", "Kodak/Kodak_Tri-X_400_PeB"):
        row = [tile(crop(src), "Original", 400, "recorte 100%")]
        for iso in (100, 300, 400):
            p = load_xmp(os.path.join(PRESETS, f"{look}_Grao{iso}.xmp"))
            row.append(tile(crop(apply_preset(src, p)), p["_name"], 400, f"recorte 100% · grão {iso}"))
        rows.append(row)
    sheet([t for r in rows for t in r], 4).save(os.path.join(outdir, "grain_comparison.jpg"), quality=92)
    print("pronto ->", outdir)


def main_vintage(photo, outdir):
    os.makedirs(outdir, exist_ok=True)
    src = np.asarray(Image.open(photo).convert("RGB"), dtype=np.float32) / 255.0
    names = ["Kodachrome_64", "Polaroid_SX-70", "Anos_70", "Cross_Process",
             "Instamatic_126", "Lomo", "Sepia_Antigo", "Super_8"]
    tiles = [tile(src, "Original", 440, "sem preset")]
    for n in names:
        f = os.path.join(PRESETS, "Vintage", f"Vintage_{n}_Grao300.xmp")
        p = load_xmp(f)
        res = apply_preset(src, p)
        tiles.append(tile(res, p["_name"].replace("Grão", "grão"), 440, os.path.basename(f)))
        Image.fromarray((res * 255 + 0.5).astype(np.uint8)).save(
            os.path.join(outdir, "full_" + os.path.basename(f).replace(".xmp", ".jpg")), quality=90)
        print("ok", p["_name"])
    sheet(tiles, 3).save(os.path.join(outdir, "contact_sheet_vintage.jpg"), quality=92)


def main_cine(photo, outdir):
    os.makedirs(outdir, exist_ok=True)
    src = np.asarray(Image.open(photo).convert("RGB"), dtype=np.float32) / 255.0
    pick = [("CineStill_800T", 400), ("CineStill_50D", 100), ("Ilford_HP5_Plus_400", 400),
            ("Ilford_HP5_Push_1600", 800), ("Ilford_Delta_100", 100)]
    tiles = [tile(src, "Original", 440, "sem preset")]
    for n, iso in pick:
        f = os.path.join(PRESETS, "Cine_e_PB", f"{n}_Grao{iso}.xmp")
        p = load_xmp(f)
        res = apply_preset(src, p)
        tiles.append(tile(res, p["_name"].replace("Grão", "grão"), 440, os.path.basename(f)))
        Image.fromarray((res * 255 + 0.5).astype(np.uint8)).save(
            os.path.join(outdir, "full_" + os.path.basename(f).replace(".xmp", ".jpg")), quality=90)
    sheet(tiles, 3).save(os.path.join(outdir, "contact_sheet_cine_pb.jpg"), quality=92)
    H, W = src.shape[:2]
    y0, x0, sz = int(H * 0.14), int(W * 0.17), 520
    crop = lambda a: a[y0:y0 + sz, x0:x0 + sz]
    cells = []
    for n, isos in (("CineStill_800T", (100, 400, 800)), ("Ilford_HP5_Push_1600", (300, 400, 800))):
        cells.append(tile(crop(src), "Original", 400, "recorte 100%"))
        for iso in isos:
            p = load_xmp(os.path.join(PRESETS, "Cine_e_PB", f"{n}_Grao{iso}.xmp"))
            cells.append(tile(crop(apply_preset(src, p)), p["_name"], 400, f"recorte 100% · grão {iso}"))
    sheet(cells, 4).save(os.path.join(outdir, "grain_comparison_cine_pb.jpg"), quality=92)


def main_claro(photo, outdir):
    os.makedirs(outdir, exist_ok=True)
    src = np.asarray(Image.open(photo).convert("RGB"), dtype=np.float32) / 255.0
    names = ["Pastel_Aereo", "Creme", "Sonho", "Branco_Limpo", "Verao_Claro", "Rose",
             "Menta", "Praia", "Luz_Dourada_Clara", "Neve"]
    tiles = [tile(src, "Original", 330, "sem preset")]
    for n in names:
        f = os.path.join(PRESETS, "Claro_e_Aereo", f"{n}_Limpo.xmp")
        p = load_xmp(f)
        res = apply_preset(src, p)
        tiles.append(tile(res, p["_name"].replace(" · Limpo", ""), 330, "limpo"))
        Image.fromarray((res * 255 + 0.5).astype(np.uint8)).save(
            os.path.join(outdir, "full_" + os.path.basename(f).replace(".xmp", ".jpg")), quality=90)
    sheet(tiles, 4).save(os.path.join(outdir, "contact_sheet_claro.jpg"), quality=92)


def main_amados(photo, outdir):
    os.makedirs(outdir, exist_ok=True)
    src = np.asarray(Image.open(photo).convert("RGB"), dtype=np.float32) / 255.0
    pick = [("Fuji_Pro_400H", 400), ("Fuji_Velvia_50", 100), ("Kodak_Ektachrome_E100", 100),
            ("Teal_e_Laranja", 300), ("Fade_Matte", 300)]
    tiles = [tile(src, "Original", 440, "sem preset")]
    for n, iso in pick:
        f = os.path.join(PRESETS, "Mais_Amados", f"{n}_Grao{iso}.xmp")
        p = load_xmp(f)
        res = apply_preset(src, p)
        tiles.append(tile(res, p["_name"].replace("Grão", "grão"), 440, os.path.basename(f)))
        Image.fromarray((res * 255 + 0.5).astype(np.uint8)).save(
            os.path.join(outdir, "full_" + os.path.basename(f).replace(".xmp", ".jpg")), quality=90)
    sheet(tiles, 3).save(os.path.join(outdir, "contact_sheet_mais_amados.jpg"), quality=92)


if __name__ == "__main__":
    if len(sys.argv) > 3 and sys.argv[3] == "amados":
        main_amados(sys.argv[1], sys.argv[2])
    elif len(sys.argv) > 3 and sys.argv[3] == "claro":
        main_claro(sys.argv[1], sys.argv[2])
    elif len(sys.argv) > 3 and sys.argv[3] == "cine":
        main_cine(sys.argv[1], sys.argv[2])
    elif len(sys.argv) > 3 and sys.argv[3] == "vintage":
        main_vintage(sys.argv[1], sys.argv[2])
    else:
        main(sys.argv[1], sys.argv[2])
