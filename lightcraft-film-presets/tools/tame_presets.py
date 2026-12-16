#!/usr/bin/env python3
"""Lê presets em DNG (Lightroom Mobile) e gera XMP "domados".

O que corrige (problemas típicos de presets exportados como DNG de uma foto):
  - Exposição fixa (gravada para UMA foto)            -> reduzida a no máx. ±0,2
  - Sliders no limite (-100/+100)                      -> compressão suave (tanh)
  - HSL com matiz/luminância extremos                  -> limitados
  - Curva mestra + curvas RGB iguais empilhadas        -> fundidas numa só, mais suaves
  - Pretos levantados demais pela curva                -> teto de 24/255
  - Nitidez, redução de ruído, lente, upright, local   -> removidos (são da foto, não do look)
  - Balanço de branco muito forte                      -> reduzido

Uso: python3 -I tame_presets.py PASTA_COM_DNGS [PASTA2 ...] -- PASTA_SAIDA
"""
import glob
import math
import os
import re
import sys
import uuid
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape

CRS = "{http://ns.adobe.com/camera-raw-settings/1.0/}"
RDF = "{http://www.w3.org/1999/02/22-rdf-syntax-ns#}"
COLORS = ["Red", "Orange", "Yellow", "Green", "Aqua", "Blue", "Purple", "Magenta"]


def read_dng(path):
    b = open(path, "rb").read()
    m = re.search(rb"<x:xmpmeta.*?</x:xmpmeta>", b, re.S)
    if not m:
        return None
    root = ET.fromstring(m.group(0))
    p = {}
    for d in root.iter(RDF + "Description"):
        for k, v in d.attrib.items():
            if k.startswith(CRS):
                p[k[len(CRS):]] = v
        for ch in d:
            if ch.tag.startswith(CRS):
                pts = [li.text for li in ch.iter(RDF + "li") if li.text and "," in li.text]
                if pts and ch.tag[len(CRS):].startswith("ToneCurvePV2012"):
                    p[ch.tag[len(CRS):]] = [tuple(float(n) for n in t.split(",")) for t in pts]
    return p


def num(p, k, d=0.0):
    try:
        return float(str(p.get(k, d)).replace("+", ""))
    except ValueError:
        return d


def soft(v, limit):
    """Compressão suave: valores pequenos passam quase iguais, extremos são contidos."""
    return limit * math.tanh(v / limit)


def curve_lut(pts):
    xs, ys = zip(*pts)
    return [min(255.0, max(0.0, y)) for y in
            (_interp(x, xs, ys) for x in range(256))]


def _interp(x, xs, ys):
    if x <= xs[0]:
        return ys[0]
    for i in range(1, len(xs)):
        if x <= xs[i]:
            t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]) if xs[i] != xs[i - 1] else 0
            return ys[i - 1] + (ys[i] - ys[i - 1]) * t
    return ys[-1]


def is_identity(pts):
    return not pts or all(abs(x - y) < 1 for x, y in pts)


def smooth(lut, k=6):
    pad = [lut[0]] * k + list(lut) + [lut[-1]] * k
    return [sum(pad[i:i + 2 * k + 1]) / (2 * k + 1) for i in range(256)]


def sample(lut, strength=0.7, black_cap=24, white_floor=236):
    """Mistura a curva com a identidade, limita pretos/brancos e reamostra em 7 pontos."""
    lut = smooth(lut)
    out = []
    for x in (0, 42, 85, 128, 170, 213, 255):
        y = x + (lut[x] - x) * strength
        out.append((x, y))
    out[0] = (0, min(black_cap, max(0, out[0][1])))
    out[-1] = (255, max(white_floor, min(255, out[-1][1])))
    # sem inversões
    for i in range(1, len(out)):
        if out[i][1] <= out[i - 1][1]:
            out[i] = (out[i][0], out[i - 1][1] + 1)
    return [(x, int(round(min(255, y)))) for x, y in out]


def tame(p):
    """Devolve (dict de atributos limpos, curvas, notas sobre o que mudou)."""
    notes = []
    a = {}

    def put(key, val, dec=0):
        if abs(val) >= (0.5 if dec == 0 else 0.005):
            a[key] = f"{val:+.{dec}f}" if dec else f"{int(round(val)):+d}"

    limits = dict(Contrast2012=40, Highlights2012=55, Shadows2012=55, Whites2012=35,
                  Blacks2012=35, Clarity2012=20, Vibrance=30, Saturation=30, Dehaze=10)
    for k, lim in limits.items():
        v = num(p, k)
        nv = soft(v, lim)
        if abs(v) - abs(nv) > 15:
            notes.append(f"{k} {v:+.0f} -> {nv:+.0f}")
        put(k, nv)
    ev = num(p, "Exposure2012")
    nev = soft(ev * 0.5, 0.2)  # mantém só uma fração: o resto era ajuste para a foto de exemplo
    if abs(ev) > 0.3:
        notes.append(f"Exposição {ev:+.2f} -> {nev:+.2f}")
    put("Exposure2012", nev, 2)

    # balanço de branco
    t, ti = soft(num(p, "IncrementalTemperature"), 14), soft(num(p, "IncrementalTint"), 10)
    if abs(num(p, "IncrementalTemperature")) > 20 or abs(num(p, "IncrementalTint")) > 15:
        notes.append(f"Balanço de branco {num(p, 'IncrementalTemperature'):+.0f}/{num(p, 'IncrementalTint'):+.0f} -> {t:+.0f}/{ti:+.0f}")
    put("IncrementalTemperature", t)
    put("IncrementalTint", ti)

    # HSL
    for c in COLORS:
        for kind, lim in (("Hue", 25), ("Saturation", 45), ("Luminance", 35)):
            key = f"{kind}Adjustment{c}"
            v = num(p, key)
            nv = soft(v * 0.9, lim)
            if abs(v) - abs(nv) > 25:
                notes.append(f"HSL {c} {kind[:3]} {v:+.0f} -> {nv:+.0f}")
            put(key, nv)

    # calibração e curva paramétrica
    for k in ("RedHue", "RedSaturation", "GreenHue", "GreenSaturation", "BlueHue", "BlueSaturation", "ShadowTint"):
        put(k, soft(num(p, k), 20))
    for k in ("ParametricShadows", "ParametricDarks", "ParametricLights", "ParametricHighlights"):
        put(k, soft(num(p, k), 30))
    for k in ("ParametricShadowSplit", "ParametricMidtoneSplit", "ParametricHighlightSplit"):
        if k in p and not all(p.get(x, "0") in ("0", "+0") for x in
                              ("ParametricShadows", "ParametricDarks", "ParametricLights", "ParametricHighlights")):
            a[k] = str(int(num(p, k)))

    # tonalização
    for k in ("SplitToningShadowSaturation", "SplitToningHighlightSaturation"):
        v = num(p, k)
        if v:
            a[k] = str(int(round(soft(v, 30))))
            hk = k.replace("Saturation", "Hue")
            a[hk] = str(int(num(p, hk)))
    put("SplitToningBalance", soft(num(p, "SplitToningBalance"), 40))

    # efeitos
    ga = num(p, "GrainAmount")
    if ga:
        a["GrainAmount"] = str(int(min(ga, 40)))
        a["GrainSize"] = str(int(num(p, "GrainSize", 25)))
        a["GrainFrequency"] = str(int(num(p, "GrainFrequency", 50)))
    va = num(p, "PostCropVignetteAmount")
    if va:
        put("PostCropVignetteAmount", soft(va, 30))
        a["PostCropVignetteMidpoint"] = "50"
        a["PostCropVignetteFeather"] = "70"
        a["PostCropVignetteRoundness"] = "0"
        a["PostCropVignetteStyle"] = "1"

    # curvas: funde mestra + RGB quando o RGB é uma curva igual nos 3 canais
    master = p.get("ToneCurvePV2012")
    rgb = [p.get(f"ToneCurvePV2012{c}") for c in ("Red", "Green", "Blue")]
    curves = {}
    rgb_present = [c for c in rgb if c and not is_identity(c)]
    mlut = curve_lut(master) if master and not is_identity(master) else None
    if len(rgb_present) == 3:
        luts = [curve_lut(c) for c in rgb]
        same = all(max(abs(luts[0][x] - l[x]) for x in range(256)) < 6 for l in luts[1:])
        if same:
            comb = [_interp(luts[0][x], range(256), mlut) if mlut else luts[0][x] for x in range(256)]
            curves["ToneCurvePV2012"] = sample(comb)
            if mlut:
                notes.append("curva mestra + curvas RGB iguais fundidas numa só")
        else:
            curves["ToneCurvePV2012"] = sample(mlut) if mlut else None
            for name, l in zip(("Red", "Green", "Blue"), luts):
                curves["ToneCurvePV2012" + name] = sample(l, 0.7, 12, 244)
    elif mlut:
        curves["ToneCurvePV2012"] = sample(mlut)
        if mlut[0] > 40:
            notes.append(f"pretos levantados {mlut[0]:.0f}/255 -> máx. 24")
    curves = {k: v for k, v in curves.items() if v}
    return a, curves, notes


def curve_xml(tag, pts):
    items = "\n".join(f"     <rdf:li>{x}, {y}</rdf:li>" for x, y in pts)
    return f"   <crs:{tag}>\n    <rdf:Seq>\n{items}\n    </rdf:Seq>\n   </crs:{tag}>"


def build_xmp(name, group, attrs, curves, sort):
    pid = str(uuid.uuid5(uuid.NAMESPACE_URL, f"lightcraft-tamed/{group}/{name}")).upper()
    head = [("PresetType", "Normal"), ("Cluster", ""), ("UUID", pid), ("SupportsAmount", "True"),
            ("SupportsColor", "True"), ("SupportsMonochrome", "False"), ("SupportsHighDynamicRange", "True"),
            ("SupportsNormalDynamicRange", "True"), ("SupportsSceneReferred", "True"),
            ("SupportsOutputReferred", "True"), ("CameraModelRestriction", ""), ("Copyright", ""),
            ("ContactInfo", ""), ("Version", "14.0"), ("ProcessVersion", "11.0"), ("HasSettings", "True")]
    lines = [f'   crs:{k}="{v}"' for k, v in head + list(attrs.items())]
    names = ("".join(
        f'   <crs:{t}><rdf:Alt><rdf:li xml:lang="x-default">{escape(v)}</rdf:li></rdf:Alt></crs:{t}>\n'
        for t, v in (("Name", name), ("ShortName", name), ("SortName", sort), ("Group", group))))
    body = "\n".join(curve_xml(k, v) for k, v in curves.items())
    return ('<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0-c000">\n'
            ' <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">\n'
            '  <rdf:Description rdf:about=""\n   xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"\n'
            + "\n".join(lines) + ">\n" + names + body + "\n  </rdf:Description>\n </rdf:RDF>\n</x:xmpmeta>\n")


def natural(path):
    return [int(n) for n in re.findall(r"\d+", os.path.basename(path))]


def collection_name(folder):
    n = os.path.basename(folder.rstrip("/"))
    n = re.sub(r"^[0-9a-f]{8}-", "", n)            # prefixo de upload
    n = re.sub(r"-Mobile.*$", "", n)
    return re.sub(r"(?<=[a-z])(?=[A-Z])", " ", n)  # PastelNature -> Pastel Nature


def main(argv):
    if "--" not in argv:
        sys.exit(__doc__)
    i = argv.index("--")
    ins, out = argv[:i], argv[i + 1]
    total = 0
    for folder in ins:
        coll = collection_name(folder)
        cdir = os.path.join(out, coll.replace(" ", ""))
        os.makedirs(cdir, exist_ok=True)
        files = sorted(glob.glob(os.path.join(folder, "*.dng")), key=natural)
        for f in files:
            p = read_dng(f)
            if p is None:
                print("sem XMP:", f)
                continue
            n = natural(f)[-1]
            name = f"{coll} {n:02d}"
            attrs, curves, notes = tame(p)
            xml = build_xmp(name, f"Melhorados · {coll}", attrs, curves, f"{coll}-{n:02d}")
            with open(os.path.join(cdir, name.replace(" ", "_") + ".xmp"), "w", encoding="utf-8") as fh:
                fh.write(xml)
            total += 1
            print(f"{name}: " + ("; ".join(notes) if notes else "ajustes leves"))
    print(f"{total} presets gravados em {out}")


if __name__ == "__main__":
    main(sys.argv[1:])
