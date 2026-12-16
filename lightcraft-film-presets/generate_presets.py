#!/usr/bin/env python3
"""Gera presets XMP (Camera Raw / Lightroom) de filme analógico.

Cada "look" (cor/curvas) é combinado com 3 níveis de grão (ISO 100, 300, 400),
e há também presets só de grão para empilhar sobre qualquer edição.

Uso:  python3 generate_presets.py        -> cria as pastas ao lado do script
Para ajustar um look, edite o dicionário LOOKS e rode de novo.
"""
import os
import uuid
import unicodedata
import zipfile
from xml.sax.saxutils import escape

OUT = os.path.dirname(os.path.abspath(__file__))
GROUP = "Film Analogico"

# ---- Grão: (Amount, Size, Frequency/Roughness) -----------------------------
GRAIN = {
    100: (16, 20, 45),   # fino, quase imperceptível
    300: (34, 32, 55),   # intermediário, textura visível
    400: (48, 42, 62),   # clássico de ISO 400, bem presente
    800: (62, 52, 68),   # filme empurrado / ISO 800 (só nos looks que usam)
}

# ---- Looks -----------------------------------------------------------------
# curve: pontos (entrada, saída) 0-255. r/g/b: curvas por canal.
# hsl: {cor: (matiz, saturação, luminância)} em -100..+100
# split: (hue_sombra, sat_sombra, hue_luz, sat_luz, balanço)
LOOKS = {
    "portra160": dict(
        brand="Kodak", name="Portra 160", folder="Kodak", native=100,
        basic=dict(Exposure2012=0.10, Contrast2012=-14, Highlights2012=-22, Shadows2012=22,
                   Whites2012=-6, Blacks2012=10, Texture=-6, Clarity2012=-8, Vibrance=4, Saturation=-12),
        curve=[(0, 12), (64, 63), (128, 131), (192, 195), (255, 247)],
        r=[(0, 6), (128, 130), (255, 255)], g=[(0, 4), (128, 128), (255, 252)], b=[(0, 12), (128, 126), (255, 246)],
        hsl=dict(Red=(0, -4, 4), Orange=(-2, 2, 10), Yellow=(-6, -14, 4), Green=(-8, -22, 6),
                 Aqua=(0, -12, 0), Blue=(4, -14, -4), Purple=(0, -10, 0), Magenta=(0, -8, 0)),
        split=(205, 5, 38, 8, 10), vignette=-6,
    ),
    "portra400": dict(
        brand="Kodak", name="Portra 400", folder="Kodak", native=400,
        basic=dict(Exposure2012=0.15, Contrast2012=-8, Highlights2012=-26, Shadows2012=20,
                   Whites2012=-8, Blacks2012=12, Texture=-4, Clarity2012=-5, Vibrance=8, Saturation=-6),
        curve=[(0, 14), (64, 62), (128, 130), (192, 194), (255, 246)],
        r=[(0, 5), (128, 132), (255, 255)], g=[(0, 3), (128, 128), (255, 252)], b=[(0, 14), (128, 123), (255, 244)],
        hsl=dict(Red=(0, -2, 4), Orange=(-3, 4, 10), Yellow=(-8, -12, 4), Green=(-6, -18, 4),
                 Aqua=(-4, -8, 0), Blue=(4, -10, -6), Purple=(0, -8, 0), Magenta=(0, -6, 0)),
        split=(200, 6, 40, 10, 10), vignette=-8,
    ),
    "gold200": dict(
        brand="Kodak", name="Gold 200", folder="Kodak", native=100,
        basic=dict(Exposure2012=0.12, Contrast2012=10, Highlights2012=-18, Shadows2012=14,
                   Whites2012=6, Blacks2012=-4, Texture=2, Clarity2012=2, Vibrance=12, Saturation=4),
        curve=[(0, 8), (64, 58), (128, 130), (192, 198), (255, 252)],
        r=[(0, 4), (128, 136), (255, 255)], g=[(0, 0), (128, 131), (255, 250)], b=[(0, 8), (128, 112), (255, 228)],
        hsl=dict(Red=(2, 4, 0), Orange=(-4, 8, 6), Yellow=(-10, 10, 4), Green=(-14, -6, 2),
                 Aqua=(-6, -6, 0), Blue=(0, -8, -8), Purple=(0, -4, 0), Magenta=(0, 0, 0)),
        split=(30, 6, 45, 18, 20), vignette=-12,
    ),
    "ektar100": dict(
        brand="Kodak", name="Ektar 100", folder="Kodak", native=100,
        basic=dict(Exposure2012=0.05, Contrast2012=22, Highlights2012=-20, Shadows2012=10,
                   Whites2012=10, Blacks2012=-12, Texture=6, Clarity2012=8, Vibrance=18, Saturation=14),
        curve=[(0, 4), (48, 38), (128, 128), (208, 220), (255, 254)],
        r=[(0, 2), (128, 132), (255, 255)], g=[(0, 0), (128, 128), (255, 255)], b=[(0, 4), (128, 124), (255, 250)],
        hsl=dict(Red=(0, 14, -4), Orange=(-2, 8, 2), Yellow=(-4, 6, 0), Green=(4, 8, -6),
                 Aqua=(0, 8, -4), Blue=(0, 16, -10), Purple=(0, 4, 0), Magenta=(0, 6, 0)),
        split=(220, 3, 40, 5, 0), vignette=-10,
    ),
    "ultramax400": dict(
        brand="Kodak", name="Ultramax 400", folder="Kodak", native=400,
        basic=dict(Exposure2012=0.10, Contrast2012=14, Highlights2012=-14, Shadows2012=12,
                   Whites2012=4, Blacks2012=-6, Texture=2, Clarity2012=3, Vibrance=10, Saturation=6),
        curve=[(0, 8), (64, 56), (128, 130), (192, 200), (255, 250)],
        r=[(0, 4), (128, 134), (255, 255)], g=[(0, 4), (128, 130), (255, 252)], b=[(0, 8), (128, 118), (255, 234)],
        hsl=dict(Red=(0, 6, 0), Orange=(-3, 6, 4), Yellow=(-8, 8, 2), Green=(-10, 0, 0),
                 Aqua=(-4, -4, 0), Blue=(0, -4, -6), Purple=(0, 0, 0), Magenta=(0, 2, 0)),
        split=(120, 4, 42, 14, 15), vignette=-12,
    ),
    "agfavista200": dict(
        brand="Agfa", name="Vista 200", folder="Agfa", native=100,
        basic=dict(Exposure2012=0.08, Contrast2012=16, Highlights2012=-16, Shadows2012=10,
                   Whites2012=2, Blacks2012=-8, Texture=2, Clarity2012=4, Vibrance=12, Saturation=8),
        curve=[(0, 6), (64, 54), (128, 128), (192, 202), (255, 252)],
        r=[(0, 4), (128, 138), (255, 255)], g=[(0, 6), (128, 126), (255, 248)], b=[(0, 6), (128, 122), (255, 240)],
        hsl=dict(Red=(4, 16, -4), Orange=(0, 8, 2), Yellow=(-6, 4, 0), Green=(-6, -4, -4),
                 Aqua=(0, -2, 0), Blue=(4, 4, -8), Purple=(6, 6, 0), Magenta=(6, 10, 0)),
        split=(150, 6, 20, 12, 5), vignette=-14,
    ),
    "supera400": dict(
        brand="Fuji", name="Superia 400", folder="Fuji", native=400,
        basic=dict(Exposure2012=0.10, Contrast2012=8, Highlights2012=-18, Shadows2012=16,
                   Whites2012=0, Blacks2012=-2, Texture=0, Clarity2012=0, Vibrance=8, Saturation=2),
        curve=[(0, 10), (64, 60), (128, 129), (192, 198), (255, 250)],
        r=[(0, 2), (128, 124), (255, 250)], g=[(0, 8), (128, 132), (255, 255)], b=[(0, 10), (128, 126), (255, 248)],
        hsl=dict(Red=(0, 2, 0), Orange=(2, 0, 4), Yellow=(-4, -4, 2), Green=(8, 10, 0),
                 Aqua=(4, 8, 0), Blue=(-4, 4, -4), Purple=(0, -2, 0), Magenta=(0, 0, 0)),
        split=(170, 8, 50, 6, -5), vignette=-10,
    ),
    "trix400": dict(
        brand="Kodak", name="Tri-X 400 P&B", folder="Kodak", native=400, bw=True,
        basic=dict(Exposure2012=0.05, Contrast2012=14, Highlights2012=-20, Shadows2012=14,
                   Whites2012=-2, Blacks2012=-4, Texture=3, Clarity2012=5, Vibrance=0, Saturation=0),
        curve=[(0, 8), (48, 40), (128, 128), (208, 216), (255, 248)],
        r=None, g=None, b=None,
        gray=dict(Red=10, Orange=14, Yellow=6, Green=-6, Aqua=-10, Blue=-18, Purple=-8, Magenta=0),
        split=(0, 0, 40, 4, 0), vignette=-14,
    ),
    # ------------------------------------------------------------ VINTAGE
    "kodachrome64": dict(
        brand="Vintage", name="Kodachrome 64", folder="Vintage", native=100,
        basic=dict(Exposure2012=0.05, Contrast2012=20, Highlights2012=-14, Shadows2012=6,
                   Whites2012=6, Blacks2012=-8, Texture=4, Clarity2012=4, Vibrance=10, Saturation=8),
        curve=[(0, 6), (48, 38), (128, 130), (208, 222), (255, 252)],
        r=[(0, 3), (128, 136), (255, 255)], g=[(0, 0), (128, 127), (255, 250)], b=[(0, 5), (128, 120), (255, 240)],
        hsl=dict(Red=(0, 18, -6), Orange=(-2, 8, 2), Yellow=(-6, 6, 2), Green=(6, -4, -8),
                 Aqua=(0, -6, 0), Blue=(-4, 14, -12), Purple=(0, 6, 0), Magenta=(0, 8, 0)),
        split=(210, 4, 42, 10, 10), vignette=-12,
    ),
    "polaroid": dict(
        brand="Vintage", name="Polaroid SX-70", folder="Vintage", native=100,
        basic=dict(Exposure2012=0.20, Contrast2012=-16, Highlights2012=-10, Shadows2012=24,
                   Whites2012=-12, Blacks2012=24, Texture=-8, Clarity2012=-10, Vibrance=-4, Saturation=-14),
        curve=[(0, 34), (64, 78), (128, 136), (192, 198), (255, 238)],
        r=[(0, 22), (128, 134), (255, 250)], g=[(0, 30), (128, 130), (255, 244)], b=[(0, 40), (128, 120), (255, 222)],
        hsl=dict(Red=(0, -6, 4), Orange=(-4, 0, 8), Yellow=(-10, -6, 6), Green=(10, -14, 0),
                 Aqua=(8, 6, 0), Blue=(8, -10, -4), Purple=(0, -10, 0), Magenta=(0, -8, 0)),
        split=(175, 14, 48, 18, 15), vignette=-24,
    ),
    "anos70": dict(
        brand="Vintage", name="Anos 70", folder="Vintage", native=400,
        basic=dict(Exposure2012=0.10, Contrast2012=-6, Highlights2012=-20, Shadows2012=18,
                   Whites2012=-10, Blacks2012=18, Texture=0, Clarity2012=-4, Vibrance=4, Saturation=-4),
        curve=[(0, 26), (64, 70), (128, 134), (192, 196), (255, 244)],
        r=[(0, 14), (128, 142), (255, 255)], g=[(0, 8), (128, 126), (255, 240)], b=[(0, 14), (128, 108), (255, 206)],
        hsl=dict(Red=(4, 6, 0), Orange=(-6, 10, 6), Yellow=(-14, 6, 4), Green=(-18, -14, 0),
                 Aqua=(-8, -10, 0), Blue=(0, -14, -6), Purple=(8, -4, 0), Magenta=(6, 4, 0)),
        split=(20, 10, 38, 24, 25), vignette=-16,
    ),
    "crossprocess": dict(
        brand="Vintage", name="Cross Process", folder="Vintage", native=100,
        basic=dict(Exposure2012=-0.05, Contrast2012=16, Highlights2012=-22, Shadows2012=8,
                   Whites2012=-6, Blacks2012=-4, Texture=2, Clarity2012=4, Vibrance=12, Saturation=6),
        curve=[(0, 2), (64, 54), (128, 128), (192, 204), (255, 250)],
        r=[(0, 0), (64, 42), (128, 136), (192, 218), (255, 250)],
        g=[(0, 6), (64, 72), (128, 138), (255, 252)], b=[(0, 54), (128, 118), (255, 214)],
        hsl=dict(Red=(-4, 10, 0), Orange=(-6, 6, 0), Yellow=(-16, 12, 2), Green=(-12, 14, 0),
                 Aqua=(-6, 10, 0), Blue=(8, 6, -4), Purple=(4, 6, 0), Magenta=(6, 8, 0)),
        split=(190, 16, 70, 16, 10), vignette=-14,
    ),
    "instamatic": dict(
        brand="Vintage", name="Instamatic 126", folder="Vintage", native=100,
        basic=dict(Exposure2012=0.12, Contrast2012=8, Highlights2012=-16, Shadows2012=14,
                   Whites2012=0, Blacks2012=10, Texture=-2, Clarity2012=-4, Vibrance=6, Saturation=0),
        curve=[(0, 18), (64, 64), (128, 132), (192, 198), (255, 246)],
        r=[(0, 8), (128, 138), (255, 255)], g=[(0, 10), (128, 132), (255, 248)], b=[(0, 14), (128, 110), (255, 218)],
        hsl=dict(Red=(2, 2, 0), Orange=(-4, 6, 6), Yellow=(-10, 8, 2), Green=(-10, -4, 0),
                 Aqua=(-4, -6, 0), Blue=(0, -8, -4), Purple=(0, -2, 0), Magenta=(0, 0, 0)),
        split=(80, 8, 42, 18, 20), vignette=-32,
    ),
    "lomo": dict(
        brand="Vintage", name="Lomo", folder="Vintage", native=400,
        basic=dict(Exposure2012=0.0, Contrast2012=28, Highlights2012=-10, Shadows2012=4,
                   Whites2012=10, Blacks2012=-14, Texture=2, Clarity2012=8, Vibrance=16, Saturation=18),
        curve=[(0, 2), (48, 30), (128, 128), (208, 226), (255, 255)],
        r=[(0, 0), (128, 130), (255, 255)], g=[(0, 0), (128, 128), (255, 252)], b=[(0, 10), (128, 126), (255, 236)],
        hsl=dict(Red=(0, 12, -4), Orange=(0, 8, 0), Yellow=(-4, 10, 0), Green=(4, 12, -4),
                 Aqua=(0, 10, 0), Blue=(0, 16, -8), Purple=(0, 10, 0), Magenta=(-4, 14, 0)),
        split=(260, 14, 330, 10, -10), vignette=-48,
    ),
    "sepia": dict(
        brand="Vintage", name="Sépia Antigo", folder="Vintage", native=100, bw=True,
        basic=dict(Exposure2012=0.10, Contrast2012=6, Highlights2012=-20, Shadows2012=14,
                   Whites2012=-6, Blacks2012=16, Texture=-4, Clarity2012=-2, Vibrance=0, Saturation=0),
        curve=[(0, 22), (64, 66), (128, 130), (192, 192), (255, 238)],
        r=None, g=None, b=None,
        gray=dict(Red=8, Orange=10, Yellow=6, Green=-2, Aqua=-4, Blue=-10, Purple=-4, Magenta=0),
        split=(32, 34, 42, 22, 0), vignette=-26,
    ),
    "super8": dict(
        brand="Vintage", name="Super 8", folder="Vintage", native=400,
        basic=dict(Exposure2012=0.05, Contrast2012=6, Highlights2012=-24, Shadows2012=20,
                   Whites2012=-10, Blacks2012=12, Texture=-8, Clarity2012=-10, Vibrance=-2, Saturation=-8),
        curve=[(0, 20), (64, 66), (128, 130), (192, 196), (255, 244)],
        r=[(0, 8), (128, 136), (255, 250)], g=[(0, 14), (128, 130), (255, 246)], b=[(0, 22), (128, 122), (255, 226)],
        hsl=dict(Red=(0, 0, 0), Orange=(-2, 6, 6), Yellow=(-10, -4, 2), Green=(10, -10, 0),
                 Aqua=(12, 8, 0), Blue=(6, -6, -6), Purple=(0, -6, 0), Magenta=(0, -4, 0)),
        split=(190, 16, 36, 16, 5), vignette=-22,
    ),
    # ------------------------------------------------------------ CINE E P&B
    "cs800t": dict(
        brand="CineStill", name="800T", folder="Cine_e_PB", native=800, grains=(100, 300, 400, 800),
        basic=dict(Exposure2012=0.10, Contrast2012=6, Highlights2012=-24, Shadows2012=16,
                   Whites2012=4, Blacks2012=-2, Texture=0, Clarity2012=-6, Vibrance=6, Saturation=-2),
        curve=[(0, 10), (64, 60), (128, 130), (192, 200), (255, 250)],
        r=[(0, 0), (64, 54), (128, 128), (192, 200), (255, 250)],
        g=[(0, 8), (128, 128), (255, 250)], b=[(0, 16), (128, 132), (255, 244)],
        hsl=dict(Red=(0, 10, 4), Orange=(-4, 4, 4), Yellow=(-6, -8, 2), Green=(10, -14, -4),
                 Aqua=(0, 12, 0), Blue=(-6, 10, -6), Purple=(0, 0, 0), Magenta=(4, 6, 0)),
        split=(185, 18, 20, 8, -10), vignette=-10,
    ),
    "cs50d": dict(
        brand="CineStill", name="50D", folder="Cine_e_PB", native=100,
        basic=dict(Exposure2012=0.05, Contrast2012=4, Highlights2012=-16, Shadows2012=12,
                   Whites2012=2, Blacks2012=0, Texture=0, Clarity2012=0, Vibrance=4, Saturation=-6),
        curve=[(0, 6), (64, 60), (128, 129), (192, 197), (255, 250)],
        r=[(0, 2), (128, 131), (255, 255)], g=[(0, 4), (128, 128), (255, 250)], b=[(0, 8), (128, 122), (255, 240)],
        hsl=dict(Red=(0, 0, 0), Orange=(-2, 4, 4), Yellow=(-6, -6, 2), Green=(-4, -14, 0),
                 Aqua=(0, -4, 0), Blue=(0, -4, -4), Purple=(0, -6, 0), Magenta=(0, -4, 0)),
        split=(210, 4, 40, 8, 5), vignette=-6,
    ),
    "hp5": dict(
        brand="Ilford", name="HP5 Plus 400", folder="Cine_e_PB", native=400, bw=True,
        basic=dict(Exposure2012=0.05, Contrast2012=14, Highlights2012=-16, Shadows2012=12,
                   Whites2012=0, Blacks2012=-4, Texture=4, Clarity2012=6, Vibrance=0, Saturation=0),
        curve=[(0, 8), (64, 56), (128, 128), (192, 201), (255, 250)],
        r=None, g=None, b=None,
        gray=dict(Red=6, Orange=8, Yellow=4, Green=-2, Aqua=-4, Blue=-8, Purple=-4, Magenta=0),
        split=(0, 0, 40, 3, 0), vignette=-10,
    ),
    "hp5push": dict(
        brand="Ilford", name="HP5 Push 1600", folder="Cine_e_PB", native=800, bw=True, grains=(300, 400, 800),
        basic=dict(Exposure2012=0.10, Contrast2012=24, Highlights2012=-16, Shadows2012=4,
                   Whites2012=4, Blacks2012=-12, Texture=4, Clarity2012=6, Vibrance=0, Saturation=0),
        curve=[(0, 4), (48, 30), (128, 128), (208, 224), (255, 252)],
        r=None, g=None, b=None,
        gray=dict(Red=10, Orange=12, Yellow=6, Green=-4, Aqua=-8, Blue=-14, Purple=-6, Magenta=0),
        split=(0, 0, 40, 3, 0), vignette=-22,
    ),
    "delta100": dict(
        brand="Ilford", name="Delta 100", folder="Cine_e_PB", native=100, bw=True,
        basic=dict(Exposure2012=0.0, Contrast2012=12, Highlights2012=-14, Shadows2012=10,
                   Whites2012=2, Blacks2012=-6, Texture=8, Clarity2012=8, Vibrance=0, Saturation=0),
        curve=[(0, 4), (64, 54), (128, 128), (192, 202), (255, 252)],
        r=None, g=None, b=None,
        gray=dict(Red=4, Orange=6, Yellow=2, Green=0, Aqua=-2, Blue=-6, Purple=-2, Magenta=0),
        split=(0, 0, 40, 2, 0), vignette=-6,
    ),
    # ------------------------------------------------------------ CLARO E AÉREO
    "pastelaereo": dict(
        brand="", name="Pastel Aéreo", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.45, Contrast2012=-10, Highlights2012=-25, Shadows2012=33, Whites2012=16, Blacks2012=18, Texture=-4, Clarity2012=-6, Vibrance=6, Saturation=-8),
        curve=[(0, 18), (64, 78), (128, 144), (192, 202), (255, 255)],
        r=[(0, 8), (128, 139), (255, 255)], g=[(0, 6), (128, 136), (255, 252)], b=[(0, 16), (128, 136), (255, 248)],
        hsl=dict(Red=(0, -8, 8), Orange=(-2, -4, 12), Yellow=(-6, -14, 10), Green=(8, -22, 8), Aqua=(6, -10, 10), Blue=(4, -14, 8), Purple=(0, -6, 6), Magenta=(0, -4, 8)),
        split=(250, 8, 25, 10, 10), vignette=0,
    ),
    "creme": dict(
        brand="", name="Creme", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.40, Contrast2012=-6, Highlights2012=-24, Shadows2012=28, Whites2012=14, Blacks2012=14, Texture=-2, Clarity2012=-4, Vibrance=6, Saturation=-6),
        curve=[(0, 14), (64, 74), (128, 142), (192, 202), (255, 255)],
        r=[(0, 6), (128, 141), (255, 255)], g=[(0, 4), (128, 137), (255, 252)], b=[(0, 6), (128, 128), (255, 238)],
        hsl=dict(Red=(0, -4, 6), Orange=(-2, 6, 10), Yellow=(-8, -6, 8), Green=(-12, -18, 6), Aqua=(-4, -12, 4), Blue=(0, -16, 2), Purple=(0, -8, 0), Magenta=(0, -6, 4)),
        split=(30, 6, 45, 14, 15), vignette=0,
    ),
    "sonho": dict(
        brand="", name="Sonho", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.40, Contrast2012=-14, Highlights2012=-20, Shadows2012=36, Whites2012=10, Blacks2012=22, Texture=-10, Clarity2012=-14, Vibrance=4, Saturation=-10),
        curve=[(0, 22), (64, 82), (128, 146), (192, 204), (255, 252)],
        r=[(0, 12), (128, 142), (255, 255)], g=[(0, 6), (128, 134), (255, 246)], b=[(0, 18), (128, 140), (255, 250)],
        hsl=dict(Red=(-2, -6, 8), Orange=(-2, -4, 10), Yellow=(-8, -12, 8), Green=(8, -20, 6), Aqua=(4, -8, 6), Blue=(2, -10, 6), Purple=(0, 0, 6), Magenta=(-2, 4, 8)),
        split=(300, 10, 330, 10, 0), vignette=0,
    ),
    "brancolimpo": dict(
        brand="", name="Branco Limpo", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.45, Contrast2012=4, Highlights2012=-22, Shadows2012=24, Whites2012=20, Blacks2012=4, Texture=4, Clarity2012=0, Vibrance=0, Saturation=-12),
        curve=[(0, 8), (64, 70), (128, 142), (192, 204), (255, 255)],
        r=[(0, 4), (128, 135), (255, 255)], g=[(0, 4), (128, 136), (255, 255)], b=[(0, 8), (128, 139), (255, 255)],
        hsl=dict(Red=(0, -4, 4), Orange=(-2, -8, 6), Yellow=(-6, -18, 6), Green=(0, -26, 4), Aqua=(0, -20, 6), Blue=(0, -18, 2), Purple=(0, -12, 0), Magenta=(0, -10, 0)),
        split=(210, 3, 0, 0, 0), vignette=0,
    ),
    "veraoclaro": dict(
        brand="", name="Verão Claro", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.40, Contrast2012=4, Highlights2012=-24, Shadows2012=26, Whites2012=16, Blacks2012=4, Texture=0, Clarity2012=2, Vibrance=16, Saturation=4),
        curve=[(0, 10), (64, 72), (128, 142), (192, 204), (255, 255)],
        r=[(0, 4), (128, 140), (255, 255)], g=[(0, 6), (128, 138), (255, 254)], b=[(0, 10), (128, 134), (255, 250)],
        hsl=dict(Red=(2, 2, 4), Orange=(-2, 6, 8), Yellow=(-6, 0, 8), Green=(6, 6, 6), Aqua=(8, 10, 2), Blue=(2, 12, -2), Purple=(0, 0, 0), Magenta=(0, 0, 0)),
        split=(190, 6, 50, 12, 10), vignette=0,
    ),
    "rose": dict(
        brand="", name="Rosé", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.40, Contrast2012=-6, Highlights2012=-24, Shadows2012=28, Whites2012=14, Blacks2012=14, Texture=0, Clarity2012=-6, Vibrance=4, Saturation=-6),
        curve=[(0, 16), (64, 76), (128, 144), (192, 204), (255, 254)],
        r=[(0, 8), (128, 142), (255, 255)], g=[(0, 6), (128, 134), (255, 248)], b=[(0, 12), (128, 136), (255, 250)],
        hsl=dict(Red=(-4, 4, 8), Orange=(-4, -2, 12), Yellow=(-10, -16, 8), Green=(8, -24, 6), Aqua=(4, -12, 6), Blue=(-4, -10, 4), Purple=(0, 0, 6), Magenta=(-4, 6, 8)),
        split=(330, 8, 20, 10, 10), vignette=0,
    ),
    "menta": dict(
        brand="", name="Menta", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.40, Contrast2012=-4, Highlights2012=-22, Shadows2012=28, Whites2012=16, Blacks2012=10, Texture=0, Clarity2012=-2, Vibrance=8, Saturation=-6),
        curve=[(0, 12), (64, 72), (128, 142), (192, 204), (255, 255)],
        r=[(0, 4), (128, 132), (255, 252)], g=[(0, 10), (128, 142), (255, 255)], b=[(0, 12), (128, 138), (255, 252)],
        hsl=dict(Red=(0, -8, 6), Orange=(0, -4, 10), Yellow=(8, -6, 8), Green=(-8, 8, 6), Aqua=(0, 10, 8), Blue=(0, -4, 4), Purple=(0, 0, 0), Magenta=(0, 0, 0)),
        split=(170, 8, 100, 6, -5), vignette=0,
    ),
    "praia": dict(
        brand="", name="Praia", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.45, Contrast2012=2, Highlights2012=-26, Shadows2012=26, Whites2012=18, Blacks2012=8, Texture=0, Clarity2012=0, Vibrance=12, Saturation=2),
        curve=[(0, 10), (64, 72), (128, 142), (192, 204), (255, 255)],
        r=[(0, 4), (128, 136), (255, 254)], g=[(0, 8), (128, 139), (255, 255)], b=[(0, 12), (128, 139), (255, 252)],
        hsl=dict(Red=(0, 0, 6), Orange=(-2, 0, 10), Yellow=(-4, -4, 10), Green=(14, -8, 4), Aqua=(-6, 14, 2), Blue=(-4, 14, -4), Purple=(0, 0, 0), Magenta=(0, 0, 0)),
        split=(195, 8, 45, 10, 10), vignette=0,
    ),
    "luzdourada": dict(
        brand="", name="Luz Dourada Clara", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.40, Contrast2012=-2, Highlights2012=-26, Shadows2012=26, Whites2012=14, Blacks2012=10, Texture=0, Clarity2012=-2, Vibrance=10, Saturation=0),
        curve=[(0, 12), (64, 74), (128, 142), (192, 202), (255, 254)],
        r=[(0, 6), (128, 142), (255, 255)], g=[(0, 4), (128, 136), (255, 250)], b=[(0, 8), (128, 128), (255, 232)],
        hsl=dict(Red=(2, 2, 6), Orange=(-4, 8, 10), Yellow=(-10, 4, 8), Green=(-10, -10, 4), Aqua=(-4, -10, 2), Blue=(0, -12, 0), Purple=(0, 0, 0), Magenta=(0, 0, 0)),
        split=(30, 8, 42, 18, 20), vignette=0,
    ),
    "neve": dict(
        brand="", name="Neve", folder="Claro_e_Aereo", native=100, grains=(0, 100),
        basic=dict(Exposure2012=0.45, Contrast2012=2, Highlights2012=-20, Shadows2012=24, Whites2012=20, Blacks2012=6, Texture=0, Clarity2012=2, Vibrance=0, Saturation=-14),
        curve=[(0, 10), (64, 72), (128, 142), (192, 206), (255, 255)],
        r=[(0, 4), (128, 132), (255, 252)], g=[(0, 8), (128, 137), (255, 254)], b=[(0, 14), (128, 142), (255, 255)],
        hsl=dict(Red=(0, 0, 0), Orange=(0, -10, 8), Yellow=(-4, -22, 6), Green=(4, -26, 4), Aqua=(4, -6, 6), Blue=(0, -4, 6), Purple=(0, 0, 0), Magenta=(0, 0, 0)),
        split=(215, 8, 200, 4, 0), vignette=0,
    ),
    # ------------------------------------------------------------ MAIS AMADOS
    "pro400h": dict(
        brand="Fuji", name="Pro 400H", folder="Mais_Amados", native=100,
        basic=dict(Exposure2012=0.15, Contrast2012=-8, Highlights2012=-22, Shadows2012=18, Whites2012=4, Blacks2012=10, Texture=-2, Clarity2012=-4, Vibrance=6, Saturation=-8),
        curve=[(0, 14), (64, 66), (128, 134), (192, 198), (255, 252)],
        r=[(0, 4), (128, 126), (255, 252)], g=[(0, 10), (128, 133), (255, 255)], b=[(0, 14), (128, 130), (255, 248)],
        hsl=dict(Red=(0, -6, 4), Orange=(0, 2, 8), Yellow=(8, -14, 4), Green=(10, -12, 4), Aqua=(6, 8, 2), Blue=(2, -6, 2), Purple=(0, -8, 0), Magenta=(0, -6, 0)),
        split=(170, 10, 55, 6, -5), vignette=-4,
    ),
    "velvia50": dict(
        brand="Fuji", name="Velvia 50", folder="Mais_Amados", native=100,
        basic=dict(Exposure2012=-0.05, Contrast2012=24, Highlights2012=-18, Shadows2012=4, Whites2012=6, Blacks2012=-10, Texture=4, Clarity2012=6, Vibrance=18, Saturation=14),
        curve=[(0, 2), (48, 34), (128, 128), (208, 224), (255, 254)],
        r=[(0, 0), (128, 132), (255, 255)], g=[(0, 0), (128, 128), (255, 254)], b=[(0, 4), (128, 126), (255, 250)],
        hsl=dict(Red=(0, 16, -4), Orange=(-2, 10, 0), Yellow=(-4, 8, 0), Green=(6, 16, -6), Aqua=(2, 12, -4), Blue=(0, 18, -8), Purple=(0, 10, 0), Magenta=(0, 12, 0)),
        split=(215, 4, 40, 6, 5), vignette=-12,
    ),
    "ektachrome": dict(
        brand="Kodak", name="Ektachrome E100", folder="Mais_Amados", native=100,
        basic=dict(Exposure2012=0.05, Contrast2012=14, Highlights2012=-16, Shadows2012=8, Whites2012=4, Blacks2012=-6, Texture=0, Clarity2012=4, Vibrance=10, Saturation=4),
        curve=[(0, 4), (60, 52), (128, 129), (196, 206), (255, 254)],
        r=[(0, 2), (128, 126), (255, 252)], g=[(0, 2), (128, 128), (255, 254)], b=[(0, 8), (128, 133), (255, 255)],
        hsl=dict(Red=(0, 6, -2), Orange=(-2, 2, 2), Yellow=(-6, 0, 2), Green=(2, 4, -2), Aqua=(0, 6, 0), Blue=(-2, 12, -6), Purple=(0, 4, 0), Magenta=(0, 4, 0)),
        split=(215, 6, 50, 4, 0), vignette=-6,
    ),
    "tealorange": dict(
        brand="", name="Teal e Laranja", folder="Mais_Amados", native=100,
        basic=dict(Exposure2012=0.0, Contrast2012=10, Highlights2012=-20, Shadows2012=6, Whites2012=4, Blacks2012=-6, Texture=2, Clarity2012=4, Vibrance=10, Saturation=0),
        curve=[(0, 6), (64, 56), (128, 128), (192, 200), (255, 252)],
        r=[(0, 0), (64, 50), (128, 130), (192, 206), (255, 255)], g=[(0, 6), (128, 128), (255, 248)], b=[(0, 14), (64, 70), (128, 126), (255, 232)],
        hsl=dict(Red=(0, 4, 0), Orange=(-2, 10, 4), Yellow=(-10, -6, 0), Green=(-10, -10, -6), Aqua=(-6, 16, -4), Blue=(-4, 12, -10), Purple=(0, 0, 0), Magenta=(0, 0, 0)),
        split=(190, 24, 35, 22, 0), vignette=-10,
    ),
    "fadematte": dict(
        brand="", name="Fade Matte", folder="Mais_Amados", native=100,
        basic=dict(Exposure2012=0.05, Contrast2012=-10, Highlights2012=-14, Shadows2012=12, Whites2012=-6, Blacks2012=14, Texture=-2, Clarity2012=-4, Vibrance=0, Saturation=-10),
        curve=[(0, 28), (64, 72), (128, 128), (192, 188), (255, 238)],
        r=[(0, 0), (128, 129), (255, 255)], g=[(0, 0), (128, 128), (255, 254)], b=[(0, 6), (128, 125), (255, 248)],
        hsl=dict(Red=(0, -6, 0), Orange=(-2, -4, 4), Yellow=(-6, -10, 2), Green=(6, -16, 0), Aqua=(4, -10, 0), Blue=(0, -12, -2), Purple=(0, -8, 0), Magenta=(0, -6, 0)),
        split=(210, 8, 40, 8, 0), vignette=-8,
    ),
}

HSL_ORDER = ["Red", "Orange", "Yellow", "Green", "Aqua", "Blue", "Purple", "Magenta"]


def sgn(v, dec=0):
    s = f"{v:+.{dec}f}" if dec else f"{int(v):+d}"
    return s


def curve_xml(tag, pts):
    items = "\n".join(f"     <rdf:li>{x}, {y}</rdf:li>" for x, y in pts)
    return f"   <crs:{tag}>\n    <rdf:Seq>\n{items}\n    </rdf:Seq>\n   </crs:{tag}>"


def build_xmp(look, iso, grain_only=False):
    key = look["key"] if look else "grain"
    if grain_only:
        title = f"Grão Filme ISO {iso}"
        short = f"Grão ISO {iso}"
        sort = f"zz-grain-{iso}"
    else:
        label = "Limpo" if iso == 0 else f"Grão {iso}"
        title = " ".join(x for x in (look["brand"], look["name"]) if x) + f" · {label}"
        short = f"{look['name']} · {label.replace('Grão ', '')}"
        sort = f"{look['brand'] or 'zz'}-{look['name']}-{iso:04d}"
    pid = str(uuid.uuid5(uuid.NAMESPACE_URL, f"lightcraft-film/{key}/{iso}")).upper()
    amt, size, freq = GRAIN.get(iso, (0, 25, 50))  # iso 0 = sem grão (versão limpa)
    attrs = []
    bw = bool(look and look.get("bw"))

    def a(k, v):
        attrs.append(f'   crs:{k}="{v}"')

    a("PresetType", "Normal")
    a("Cluster", "")
    a("UUID", pid)
    a("SupportsAmount", "False" if grain_only else "True")
    a("SupportsColor", "False" if bw else "True")
    a("SupportsMonochrome", "True" if bw else "False")
    a("SupportsHighDynamicRange", "True")
    a("SupportsNormalDynamicRange", "True")
    a("SupportsSceneReferred", "True")
    a("SupportsOutputReferred", "True")
    a("CameraModelRestriction", "")
    a("Copyright", "")
    a("ContactInfo", "")
    a("Version", "14.0")
    a("ProcessVersion", "11.0")
    a("HasSettings", "True")
    body = []

    if not grain_only:
        if bw:
            a("ConvertToGrayscale", "True")
        for k, v in look["basic"].items():
            a(k, sgn(v, 2) if k == "Exposure2012" else sgn(v))
        # HSL / mix P&B
        if bw:
            for c in HSL_ORDER:
                a(f"GrayMixer{c}", sgn(look["gray"][c]))
        else:
            for c in HSL_ORDER:
                h, s, l = look["hsl"][c]
                a(f"HueAdjustment{c}", sgn(h))
                a(f"SaturationAdjustment{c}", sgn(s))
                a(f"LuminanceAdjustment{c}", sgn(l))
        sh, ss, hh, hs, bal = look["split"]
        a("SplitToningShadowHue", sh)
        a("SplitToningShadowSaturation", ss)
        a("SplitToningHighlightHue", hh)
        a("SplitToningHighlightSaturation", hs)
        a("SplitToningBalance", sgn(bal))
        a("PostCropVignetteAmount", sgn(look["vignette"]))
        a("PostCropVignetteMidpoint", "50")
        a("PostCropVignetteFeather", "70")
        a("PostCropVignetteRoundness", "0")
        a("PostCropVignetteStyle", "1")
        a("ToneCurveName2012", "Custom")
        body.append(curve_xml("ToneCurvePV2012", look["curve"]))
        for ch, tag in (("r", "ToneCurvePV2012Red"), ("g", "ToneCurvePV2012Green"), ("b", "ToneCurvePV2012Blue")):
            if look.get(ch):
                body.append(curve_xml(tag, look[ch]))

    a("GrainAmount", amt)
    a("GrainSize", size)
    a("GrainFrequency", freq)

    names = (
        f'   <crs:Name><rdf:Alt><rdf:li xml:lang="x-default">{escape(title)}</rdf:li></rdf:Alt></crs:Name>\n'
        f'   <crs:ShortName><rdf:Alt><rdf:li xml:lang="x-default">{escape(short)}</rdf:li></rdf:Alt></crs:ShortName>\n'
        f'   <crs:SortName><rdf:Alt><rdf:li xml:lang="x-default">{escape(sort)}</rdf:li></rdf:Alt></crs:SortName>\n'
        f'   <crs:Group><rdf:Alt><rdf:li xml:lang="x-default">{GROUP}</rdf:li></rdf:Alt></crs:Group>'
    )
    head = ('<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0-c000">\n'
            ' <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">\n'
            '  <rdf:Description rdf:about=""\n'
            '   xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"\n')
    xml = head + "\n".join(attrs) + ">\n" + names + "\n" + "\n".join(body) + "\n  </rdf:Description>\n </rdf:RDF>\n</x:xmpmeta>\n"
    return xml, title


def main():
    created = []
    for key, look in LOOKS.items():
        look["key"] = key
        for iso in look.get("grains", (100, 300, 400)):
            xml, title = build_xmp(look, iso)
            d = os.path.join(OUT, "presets", look["folder"])
            os.makedirs(d, exist_ok=True)
            suffix = "Limpo" if iso == 0 else f"Grao{iso}"
            parts = [x for x in (look["brand"], look["name"]) if x]
            fn = ("_".join(parts) + f"_{suffix}.xmp").replace(" ", "_").replace("&", "e")
            fn = unicodedata.normalize("NFKD", fn).encode("ascii", "ignore").decode()
            path = os.path.join(d, fn)
            with open(path, "w", encoding="utf-8") as f:
                f.write(xml)
            created.append(path)
    for iso in (100, 300, 400):
        xml, title = build_xmp(None, iso, grain_only=True)
        d = os.path.join(OUT, "presets", "So_Grao")
        os.makedirs(d, exist_ok=True)
        path = os.path.join(d, f"Grao_Filme_ISO{iso}.xmp")
        with open(path, "w", encoding="utf-8") as f:
            f.write(xml)
        created.append(path)
    extra = ("Vintage", "Cine_e_PB", "Claro_e_Aereo", "Mais_Amados")
    for zname, keep in (("Lightcraft_Film_Presets.zip", lambda d: d not in extra),
                        ("Lightcraft_Vintage_Presets.zip", lambda d: d == "Vintage"),
                        ("Lightcraft_Cine_PB_Presets.zip", lambda d: d == "Cine_e_PB"),
                        ("Lightcraft_Claro_Aereo_Presets.zip", lambda d: d == "Claro_e_Aereo"),
                        ("Lightcraft_Mais_Amados_Presets.zip", lambda d: d == "Mais_Amados")):
        zpath = os.path.join(OUT, zname)
        with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
            for p in created:
                rel = os.path.relpath(p, os.path.join(OUT, "presets"))
                if keep(rel.split(os.sep)[0]):
                    z.write(p, rel)
    print(f"{len(created)} presets gerados")


if __name__ == "__main__":
    main()
