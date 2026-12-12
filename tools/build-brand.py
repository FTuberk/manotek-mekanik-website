"""Manotek marka varlıklarını üretir.

Kaynak: design/brand/manotek-brand-board.webp (müşterinin onayladığı logo
panosu). Simge ve MANOTEK sözcüğü panodan ölçülerek geometrik olarak
yeniden çizilir; alt satır sitedeki Hubot Sans fontunun ana hatlarından gelir.
Böylece logo hiçbir font yüklemesine bağlı olmadan her yerde aynı görünür.

    python3 tools/build-brand.py

Çıktılar public/images/brand/ ve public/favicon/ altına yazılır.
Gereksinim: Python 3, Pillow, fontTools (+ brotli).
"""

from __future__ import annotations

import io
import math
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "public/images/brand"
FAVICON = ROOT / "public/favicon"
FONTS = ROOT / "public/fonts"

# Marka paleti (logo panosundan)
NAVY = "#0B1F3B"     # Gece laciverti
STEEL = "#466A8E"    # Çelik mavisi
IVORY = "#F4EDE3"    # Sıcak fildişi
GREY = "#9BA6B2"     # Soğuk gri

# ---------------------------------------------------------------------------
# Simge: panodaki 3B şerit-M, 880×620 ölçüm uzayında.
# ---------------------------------------------------------------------------
MARK_BOX = (50, 34, 835, 587)  # x0, y0, x1, y1

# Lacivert gövde: sol duvar + kemerli kapı boşluğu + sağ üçgen.
BODY = [
    ("M", 52, 266), ("L", 52, 553), ("L", 236, 516), ("L", 236, 352),
    ("C", 276, 300, 344, 230, 418, 212), ("C", 476, 226, 524, 290, 547, 356),
    ("L", 547, 519), ("L", 833, 519), ("L", 833, 36), ("L", 590, 198),
    ("L", 470, 186), ("L", 300, 118), ("L", 150, 198), ("Z",),
]
# Çelik mavisi şerit: solda incelen, sağa doğru genişleyen akış.
RIBBON = [
    ("M", 50, 263), ("C", 150, 190, 262, 62, 360, 54),
    ("C", 420, 50, 470, 92, 540, 146), ("L", 834, 373), ("L", 834, 507),
    ("L", 560, 316), ("C", 520, 288, 494, 262, 470, 246),
    ("C", 420, 214, 360, 166, 290, 166), ("C", 220, 166, 130, 222, 50, 277),
    ("Z",),
]
# Şeridin üst yüzündeki ışık (yalnızca sol ve tepe bölümü).
RIBBON_TOP = [
    ("M", 50, 263), ("C", 150, 190, 262, 62, 360, 54),
    ("C", 420, 50, 470, 92, 540, 146), ("L", 552, 156),
    ("C", 474, 108, 424, 72, 362, 74), ("C", 272, 80, 160, 202, 50, 270),
    ("Z",),
]
# Açık gri kapı paneli.
DOOR = [
    ("M", 307, 585), ("L", 307, 368), ("C", 307, 350, 318, 340, 336, 334),
    ("L", 442, 276), ("L", 442, 568), ("Z",),
]


def fmt(v: float) -> str:
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s == "-0" else s


def path_d(cmds, dx=0.0, dy=0.0, k=1.0) -> str:
    out = []
    for c in cmds:
        if c[0] == "Z":
            out.append("Z")
            continue
        pts = c[1:]
        coords = [
            fmt((pts[i] + dx) * k) + "," + fmt((pts[i + 1] + dy) * k)
            for i in range(0, len(pts), 2)
        ]
        out.append(c[0] + " ".join(coords))
    return "".join(out)


def flatten(cmds, steps=24):
    """Bezier yollarını PNG çizimi için çokgene çevirir."""
    poly, cur = [], (0.0, 0.0)
    for c in cmds:
        if c[0] in "ML":
            cur = (c[1], c[2])
            poly.append(cur)
        elif c[0] == "C":
            p0, p1, p2, p3 = cur, (c[1], c[2]), (c[3], c[4]), (c[5], c[6])
            for i in range(1, steps + 1):
                t = i / steps
                u = 1 - t
                poly.append((
                    u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
                    u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1],
                ))
            cur = p3
    return poly


# ---------------------------------------------------------------------------
# MANOTEK sözcüğü: büyük harf yüksekliği 100 birim, geometrik çizim.
# ---------------------------------------------------------------------------
S = 21.0   # dikey gövde kalınlığı
T = 21.5   # çapraz gövdelerin dik kalınlığı


def clip(poly, x0, y0, x1, y1):
    """Sutherland–Hodgman ile dikdörtgene kırpma."""
    def cut(points, inside, inter):
        out = []
        for i, p in enumerate(points):
            q = points[i - 1]
            if inside(p):
                if not inside(q):
                    out.append(inter(q, p))
                out.append(p)
            elif inside(q):
                out.append(inter(q, p))
        return out

    def ix(x):
        return lambda a, b: (x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]))

    def iy(y):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y)

    poly = cut(poly, lambda p: p[0] >= x0, ix(x0))
    poly = cut(poly, lambda p: p[0] <= x1, ix(x1))
    poly = cut(poly, lambda p: p[1] >= y0, iy(y0))
    poly = cut(poly, lambda p: p[1] <= y1, iy(y1))
    return poly


def band(p, q, side, box, t=T):
    """p→q kenar çizgisinden `side` yönüne t kalınlığında şerit."""
    dx, dy = q[0] - p[0], q[1] - p[1]
    length = math.hypot(dx, dy)
    ux, uy = dx / length, dy / length
    nx, ny = -uy * side, ux * side
    e = 400
    a = (p[0] - ux * e, p[1] - uy * e)
    b = (q[0] + ux * e, q[1] + uy * e)
    poly = [a, b, (b[0] + nx * t, b[1] + ny * t), (a[0] + nx * t, a[1] + ny * t)]
    return clip(poly, *box)


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def ring(cx, cy, r, steps=96):
    return [(cx + r * math.cos(2 * math.pi * i / steps), cy + r * math.sin(2 * math.pi * i / steps))
            for i in range(steps)]


def letters():
    """(genişlik, [(çokgen, renk-rolü, delik?)]) listesi."""
    out = []
    # M
    w, vb = 128, 82
    out.append((w, [
        (rect(0, 0, S, 100), "ink"), (rect(w - S, 0, w, 100), "ink"),
        (band((0, 0), (w / 2, vb), -1, (0, 0, w / 2, 100)), "ink"),
        (band((w, 0), (w / 2, vb), 1, (w / 2, 0, w, 100)), "ink"),
    ]))
    # Λ (çizgisiz A) ve iç üçgen
    w = 116
    tri_h, tri_b = 36, 23
    out.append((w, [
        (band((0, 100), (w / 2, 0), 1, (0, 0, w / 2, 100), T + 1), "ink"),
        (band((w, 100), (w / 2, 0), -1, (w / 2, 0, w, 100), T + 1), "ink"),
        ([(w / 2 - tri_b, 100), (w / 2, 100 - tri_h), (w / 2 + tri_b, 100)], "accent"),
    ]))
    # N
    w = 108
    out.append((w, [
        (rect(0, 0, S, 100), "ink"), (rect(w - S, 0, w, 100), "ink"),
        (band((0, 0), (w - S, 100), -1, (0, 0, w, 100), T + 2), "ink"),
    ]))
    # O
    r = 51.5
    out.append((2 * r, [("ring", r, r - S * 1.04)]))
    # T
    w = 102
    out.append((w, [(rect(0, 0, w, S), "ink"), (rect(w / 2 - S / 2, 0, w / 2 + S / 2, 100), "ink")]))
    # E: üç çubuk, orta çubuk çelik mavisi
    w = 90
    out.append((w, [
        (rect(0, 0, w, S), "ink"), (rect(0, 50 - S / 2, w, 50 + S / 2), "accent"),
        (rect(0, 100 - S, w, 100), "ink"),
    ]))
    # K: kollar gövdede "<" biçiminde buluşur
    w = 104
    out.append((w, [
        (rect(0, 0, S, 100), "ink"),
        (band((S - 1, 33), (w - 30, 0), 1, (S - 1, 0, w, 100), T + 1), "ink"),
        (band((S - 1, 67), (w - 30, 100), -1, (S - 1, 0, w, 100), T + 1), "ink"),
    ]))
    return out


GAPS = [28, 24, 36, 28, 32, 38]   # harf çiftleri arası optik boşluklar


def wordmark():
    """Sözcüğü (genişlik, ink_d, accent_d, ink_polys, accent_polys) olarak verir."""
    x = 0.0
    ink, accent = [], []
    for i, (w, parts) in enumerate(letters()):
        for part in parts:
            if part[0] == "ring":
                _, ro, ri = part
                ink.append(("ring", x + ro, 50, ro, ri))
                continue
            poly, role = part
            moved = [(px + x, py) for px, py in poly]
            (ink if role == "ink" else accent).append(moved)
        x += w + (GAPS[i] if i < len(GAPS) else 0)
    return x - 0, ink, accent


def polys_d(polys, dx=0.0, dy=0.0, k=1.0):
    d = []
    for p in polys:
        if p[0] == "ring":
            _, cx, cy, ro, ri = p
            cx, cy = (cx + dx) * k, (cy + dy) * k
            for r, sweep in ((ro * k, 1), (ri * k, 0)):
                d.append(
                    f"M{fmt(cx - r)},{fmt(cy)}a{fmt(r)},{fmt(r)} 0 1,{sweep} {fmt(2 * r)},0"
                    f"a{fmt(r)},{fmt(r)} 0 1,{sweep} {fmt(-2 * r)},0Z"
                )
            continue
        area = sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p)))
        if area < 0:  # tüm çokgenler aynı yönde: nonzero dolguda birleşir
            p = p[::-1]
        d.append("M" + "L".join(f"{fmt((px + dx) * k)},{fmt((py + dy) * k)}" for px, py in p) + "Z")
    return "".join(d)


# ---------------------------------------------------------------------------
# Alt satır: "MEKANİK MÜHENDİSLİK", Hubot Sans geniş kesim ana hatları.
# ---------------------------------------------------------------------------
_glyph_cache = {}


def display_font(wdth=125, wght=560):
    key = (wdth, wght)
    if key not in _glyph_cache:
        fonts = []
        for name in ("hubot-sans-latin.woff2", "hubot-sans-latin-ext.woff2"):
            f = TTFont(FONTS / name)
            fonts.append(instantiateVariableFont(f, {"wdth": wdth, "wght": wght}))
        _glyph_cache[key] = fonts
    return _glyph_cache[key]


def text_outline(text, cap, tracking_em):
    """Metni (genişlik, path-d) olarak; üst kenar y=0, büyük harf yüksekliği `cap`."""
    fonts = display_font()
    cap_units = fonts[0]["OS/2"].sCapHeight
    k = cap / cap_units
    track = tracking_em * fonts[0]["head"].unitsPerEm
    x = 0.0
    paths = []
    chars = list(text)
    for i, ch in enumerate(chars):
        font = next(f for f in fonts if ord(ch) in f.getBestCmap())
        gname = font.getBestCmap()[ord(ch)]
        gs = font.getGlyphSet()
        pen = SVGPathPen(gs, ntos=fmt)
        tpen = TransformPen(pen, (k, 0, 0, -k, x * k, cap))
        gs[gname].draw(tpen)
        if pen.getCommands():
            paths.append(pen.getCommands())
        x += font["hmtx"][gname][0] + (track if i < len(chars) - 1 else 0)
    return x * k, "".join(paths)


# ---------------------------------------------------------------------------
# Kilitlenmiş kompozisyonlar
# ---------------------------------------------------------------------------
THEMES = {
    "dark": {  # açık zemin üzerinde
        "ink": NAVY, "accent": STEEL, "rule": STEEL,
        "body": ("#1C3A5E", NAVY), "ribbon": ("#3A5E85", "#7898BB", "#4F749B", "#36597F"),
        "ribbon_top": ("#9DB6D0", "#6F90B4"), "door": ("#F7F7F8", "#B4BEC9"),
    },
    "light": {  # lacivert zemin üzerinde
        "ink": IVORY, "accent": "#7FA2C6", "rule": "#7FA2C6",
        "body": ("#2C5079", "#183559"), "ribbon": ("#4E76A0", "#93B4D4", "#6489B0", "#4A7099"),
        "ribbon_top": ("#C2D4E6", "#8FAFD0"), "door": ("#FBF8F3", "#C3CBD4"),
    },
}


def defs(theme, uid):
    t = THEMES[theme]
    b, r, rt, d = t["body"], t["ribbon"], t["ribbon_top"], t["door"]
    return (
        f'<linearGradient id="{uid}b" x1="0" y1="36" x2="0" y2="585" gradientUnits="userSpaceOnUse">'
        f'<stop stop-color="{b[0]}"/><stop offset="1" stop-color="{b[1]}"/></linearGradient>'
        f'<linearGradient id="{uid}r" x1="50" y1="120" x2="834" y2="440" gradientUnits="userSpaceOnUse">'
        f'<stop stop-color="{r[0]}"/><stop offset=".42" stop-color="{r[1]}"/>'
        f'<stop offset=".72" stop-color="{r[2]}"/><stop offset="1" stop-color="{r[3]}"/></linearGradient>'
        f'<linearGradient id="{uid}t" x1="50" y1="0" x2="552" y2="0" gradientUnits="userSpaceOnUse">'
        f'<stop stop-color="{rt[1]}"/><stop offset=".6" stop-color="{rt[0]}"/>'
        f'<stop offset="1" stop-color="{rt[1]}"/></linearGradient>'
        f'<linearGradient id="{uid}d" x1="307" y1="0" x2="442" y2="0" gradientUnits="userSpaceOnUse">'
        f'<stop stop-color="{d[0]}"/><stop offset="1" stop-color="{d[1]}"/></linearGradient>'
    )


def mark_group(theme, uid, x, y, height):
    """Simgeyi (x, y) üst-sol köşesine `height` yüksekliğinde yerleştirir."""
    x0, y0, x1, y1 = MARK_BOX
    k = height / (y1 - y0)
    tr = f'translate({fmt(x)} {fmt(y)}) scale({k:.5f}) translate({-x0} {-y0})'
    return (
        f'<g transform="{tr}">'
        f'<path fill="url(#{uid}b)" d="{path_d(BODY)}"/>'
        f'<path fill="url(#{uid}d)" d="{path_d(DOOR)}"/>'
        f'<path fill="url(#{uid}r)" d="{path_d(RIBBON)}"/>'
        f'<path fill="url(#{uid}t)" opacity=".75" d="{path_d(RIBBON_TOP)}"/>'
        "</g>"
    ), (x1 - x0) * k


def word_group(theme, x, y, cap):
    t = THEMES[theme]
    k = cap / 100
    width, ink, accent = wordmark()
    return (
        f'<path fill="{t["ink"]}" d="{polys_d(ink, x / k, y / k, k)}"/>'
        f'<path fill="{t["accent"]}" d="{polys_d(accent, x / k, y / k, k)}"/>'
    ), width * k


def subtitle_group(theme, x, y, width, cap, rules=True):
    """Alt satırı verilen genişliğe yayılmış çizgilerle ortalar."""
    t = THEMES[theme]
    tw, d = text_outline("MEKANİK MÜHENDİSLİK", cap, 0.36)
    tx = x + (width - tw) / 2
    out = f'<path fill="{t["ink"]}" transform="translate({fmt(tx)} {fmt(y)})" d="{d}"/>'
    if rules:
        gap, ry, rh = cap * 1.25, y + cap / 2 - cap * 0.06, max(cap * 0.12, 1.2)
        rule_w = tx - gap - x
        if rule_w > cap:
            out += (f'<rect fill="{t["ink"]}" x="{fmt(x)}" y="{fmt(ry)}" width="{fmt(rule_w)}" height="{fmt(rh)}"/>'
                    f'<rect fill="{t["ink"]}" x="{fmt(tx + tw + gap)}" y="{fmt(ry)}" width="{fmt(rule_w)}" height="{fmt(rh)}"/>')
    return out


def svg(w, h, body, theme, uid, label="Manotek Mekanik Mühendislik"):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(w)} {fmt(h)}" '
        f'width="{fmt(w)}" height="{fmt(h)}" role="img" aria-label="{label}">'
        f"<defs>{defs(theme, uid)}</defs>{body}</svg>\n"
    )


def lockup_full(theme):
    """Pano üst satırı: simge | MANOTEK + alt satır."""
    mh = 280.0
    mark, mw = mark_group(theme, "m", 0, 0, mh)
    cap = 104.0
    gap = 64.0
    rule_x = mw + gap
    text_x = rule_x + 3 + gap
    word, ww = word_group(theme, text_x, 52, cap)
    sub = subtitle_group(theme, text_x, 52 + cap + 46, ww, 24)
    rule = f'<rect fill="{THEMES[theme]["rule"]}" x="{fmt(rule_x)}" y="12" width="3" height="{fmt(mh - 24)}"/>'
    return svg(text_x + ww + 2, mh, mark + rule + word + sub, theme, "m")


def lockup_compact(theme):
    """Başlık için: simge + MANOTEK (alt satır yok)."""
    mh = 280.0
    mark, mw = mark_group(theme, "c", 0, 0, mh)
    cap = 108.0
    text_x = mw + 70
    word, ww = word_group(theme, text_x, (mh - cap) / 2 + 22, cap)
    return svg(text_x + ww + 2, mh, mark + word, theme, "c")


def lockup_stacked(theme):
    """Ortalanmış: simge üstte, sözcük ve alt satır altta."""
    cap = 100.0
    ww, _, _ = wordmark()
    mh = 330.0
    x0, y0, x1, y1 = MARK_BOX
    mw = (x1 - x0) * mh / (y1 - y0)
    mark, _ = mark_group(theme, "s", (ww - mw) / 2, 0, mh)
    word, _ = word_group(theme, 0, mh + 70, cap)
    sub = subtitle_group(theme, 0, mh + 70 + cap + 44, ww, 23)
    return svg(ww, mh + 70 + cap + 44 + 26 + 2, mark + word + sub, theme, "s")


def mark_only(theme):
    x0, y0, x1, y1 = MARK_BOX
    mark, mw = mark_group(theme, "k", 0, 0, y1 - y0)
    return svg(mw, y1 - y0, mark, theme, "k", "Manotek")


# ---------------------------------------------------------------------------
# Favicon ve uygulama simgeleri (Pillow ile, 4× örnekleme)
# ---------------------------------------------------------------------------
def render_icon(size, background=IVORY, padding=0.16, theme="dark"):
    sup = 4
    S_ = size * sup
    img = Image.new("RGBA", (S_, S_), background if background else (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = MARK_BOX
    inner = S_ * (1 - 2 * padding)
    k = inner / (x1 - x0)
    ox = S_ * padding
    oy = (S_ - (y1 - y0) * k) / 2
    t = THEMES[theme]

    def tx(poly):
        return [((x - x0) * k + ox, (y - y0) * k + oy) for x, y in poly]

    draw.polygon(tx(flatten(BODY)), fill=t["body"][1])
    draw.polygon(tx(flatten(DOOR)), fill=t["door"][1] if size < 64 else "#DCE1E6")
    draw.polygon(tx(flatten(RIBBON)), fill=t["ribbon"][1] if size < 64 else t["ribbon"][2])
    if size >= 64:
        draw.polygon(tx(flatten(RIBBON_TOP)), fill=t["ribbon_top"][1])
    return img.resize((size, size), Image.LANCZOS)


def main():
    BRAND.mkdir(parents=True, exist_ok=True)
    FAVICON.mkdir(parents=True, exist_ok=True)
    for old in BRAND.glob("*.svg"):
        old.unlink()
    outputs = {
        "logo.svg": lockup_full("dark"),
        "logo-light.svg": lockup_full("light"),
        "logo-compact.svg": lockup_compact("dark"),
        "logo-compact-light.svg": lockup_compact("light"),
        "logo-stacked.svg": lockup_stacked("dark"),
        "logo-stacked-light.svg": lockup_stacked("light"),
        "mark.svg": mark_only("dark"),
        "mark-light.svg": mark_only("light"),
    }
    for name, content in outputs.items():
        (BRAND / name).write_text(content, encoding="utf-8")
        print("Built", name, len(content.encode()), "bytes")
    (FAVICON / "favicon.svg").write_text(outputs["mark.svg"], encoding="utf-8")

    for size, name in ((180, "icon-180.png"), (192, "icon-192.png"), (512, "icon-512.png")):
        render_icon(size).convert("RGB").save(FAVICON / name, optimize=True)
        print("Built", name)
    ico = [render_icon(s, background=None, padding=0.02) for s in (16, 32, 48)]
    buf = io.BytesIO()
    ico[2].save(buf, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
    (FAVICON / "favicon.ico").write_bytes(buf.getvalue())
    print("Built favicon.ico")


if __name__ == "__main__":
    main()
