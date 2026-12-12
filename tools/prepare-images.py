"""Create only the responsive photographs used by the site.

Run with Python + Pillow + NumPy. Each licensed source is oriented, given
one shared, restrained "brand grade" (exposure normalised, shadows lifted
toward night navy, highlights warmed toward ivory, saturation softened),
cropped, resized with light output sharpening and encoded for the web.
Content is never altered. The manifest is the contract consumed by
tools/build.mjs. Social preview images (1200x630 JPEG) go to images/og/.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageFilter, ImageOps

NAVY = np.array([11, 31, 59]) / 255
IVORY = np.array([244, 237, 227]) / 255


def brand_grade(img: Image.Image) -> Image.Image:
    """Ortak, ölçülü renk ayarı: bütün fotoğraflar aynı paletten konuşur."""
    x = np.asarray(img, dtype=np.float32) / 255
    lum = x @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    mean = float(np.clip(lum.mean(), 0.05, 0.95))
    gamma = float(np.clip(np.log(0.49) / np.log(mean), 0.72, 1.3))
    x = np.power(x, gamma)
    lum = x @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    # Doygunluğu yumuşat (gri fotoğraflar zaten etkilenmez).
    x = lum[..., None] + (x - lum[..., None]) * 0.74
    # Yumuşak S eğrisi + kaldırılmış siyah, yuvarlatılmış beyaz.
    x = x + 0.12 * np.sin((x - 0.5) * np.pi) * (x * (1 - x)) * 4 * 0.5
    x = 0.045 + x * 0.93
    # Gölgeler laciverte, ışıklar fildişine.
    shadow = ((1 - lum) ** 2)[..., None] * 0.09
    light = (lum ** 2)[..., None] * 0.08
    x = x * (1 - shadow - light) + NAVY * shadow + IVORY * light
    return Image.fromarray(np.uint8(np.clip(x, 0, 1) * 255 + 0.5))


def sharpen(img: Image.Image) -> Image.Image:
    return img.filter(ImageFilter.UnsharpMask(radius=0.7, percent=55, threshold=2))

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "design/photo-src"
OUTPUT = ROOT / "public/images"
# Crop anchors: 0 = left/top, 1 = right/bottom. Each frame is checked in situ.
PHOTOS = {
    "exp-hvac": ((.50, .50), (.60, .50)),
    "exp-ventilation": ((.50, .46), (.50, .50)),
    "exp-mechanical": ((.50, .50), (.55, .50)),
    "exp-energy": ((.50, .50), (.50, .50)),
    "sector-industrial": ((.50, .55), (.50, .50)),
    "sector-commercial": ((.50, .50), (.48, .50)),
    "sector-office": ((.50, .42), (.52, .50)),
    "sector-health": ((.50, .50), (.72, .50)),
    "sector-residential": ((.50, .40), (.42, .50)),
}
LAYOUTS = {
    "wide": (16 / 10, (2400, 1600, 960)),
    "portrait": (4 / 5, (1200, 800, 480)),
}

manifest = {}
expected = set()
for key, anchors in PHOTOS.items():
    with Image.open(SOURCE / f"{key}.jpg") as original:
        original = brand_grade(ImageOps.exif_transpose(original).convert("RGB"))
        entry = {}
        for (layout, (ratio, widths)), anchor in zip(LAYOUTS.items(), anchors):
            width = min(original.width, round(original.height * ratio))
            height = min(original.height, round(original.width / ratio))
            frame = ImageOps.fit(original, (width, height), Image.Resampling.LANCZOS, centering=anchor)
            sizes = []
            for target in widths:
                if target > frame.width:
                    continue  # Never upscale a photograph.
                output_height = round(target / ratio)
                filename = f"{key}-{layout}-{target}.webp"
                sharpen(frame.resize((target, output_height), Image.Resampling.LANCZOS)).save(
                    OUTPUT / filename, "WEBP", quality=82, method=6
                )
                expected.add(filename)
                sizes.append([target, output_height])
            if not sizes:
                raise ValueError(f"Source too small: {key} / {layout}")
            entry[layout] = {"sizes": sizes}
        manifest[key] = entry

# Remove superseded photo formats, sizes and subjects. Brand files are separate.
removed = []
for path in OUTPUT.iterdir():
    if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"} and path.name not in expected:
        removed.append(path.name)
        path.unlink()
for path in SOURCE.glob("*.jpg"):
    if path.stem not in PHOTOS:
        path.unlink()
# Paylaşım önizlemeleri: sayfa başına 1200x630 JPEG.
OG = {
    "home": ("sector-commercial", (0.5, 0.45)),
    "kurumsal": ("sector-industrial", (0.5, 0.5)),
    "uzmanliklar": ("exp-hvac", (0.55, 0.5)),
    "sektorler": ("sector-office", (0.5, 0.5)),
    "iletisim": ("exp-mechanical", (0.5, 0.5)),
}
(OUTPUT / "og").mkdir(exist_ok=True)
for name, (key, anchor) in OG.items():
    with Image.open(SOURCE / f"{key}.jpg") as original:
        graded = brand_grade(ImageOps.exif_transpose(original).convert("RGB"))
        card = sharpen(ImageOps.fit(graded, (1200, 630), Image.Resampling.LANCZOS, centering=anchor))
        card.save(OUTPUT / "og" / f"{name}.jpg", "JPEG", quality=84, optimize=True, progressive=True)

(ROOT / "tools/image-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(f"Prepared {len(PHOTOS)} photographs / {len(expected)} responsive files; removed {len(removed)} obsolete outputs.")
