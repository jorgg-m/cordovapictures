"""Build the social share (Open Graph) image from the Vogue Danna photo.

Social crawlers (Facebook, WhatsApp, LinkedIn, iMessage...) read JPEG/PNG, not
AVIF, so this makes a 1200x630 progressive JPEG under a size cap.

Usage (from the repo root, with the .venv active):
    python tools/make_og_image.py
"""

from io import BytesIO
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "originals" / "v1" / "Vogue" / "Vogue Danna.jpg"
OUTPUT = ROOT / "public" / "og" / "og-vogue-danna-v1.jpg"
WIDTH, HEIGHT = 1200, 630
MAX_BYTES = 250 * 1024
QUALITIES = range(88, 54, -3)


def to_srgb(img: Image.Image) -> tuple[Image.Image, bytes]:
    srgb = ImageCms.createProfile("sRGB")
    srgb_bytes = ImageCms.ImageCmsProfile(srgb).tobytes()
    icc = img.info.get("icc_profile")
    if not icc:
        return img.convert("RGB"), srgb_bytes
    try:
        src = ImageCms.ImageCmsProfile(BytesIO(icc))
        return ImageCms.profileToProfile(img, src, srgb, outputMode="RGB"), srgb_bytes
    except Exception:
        return img.convert("RGB"), srgb_bytes


def crop_bottom(img: Image.Image) -> Image.Image:
    """Scale to the target width, then keep the bottom HEIGHT rows."""
    scale = WIDTH / img.width
    resized = img.resize((WIDTH, round(img.height * scale)), Image.Resampling.LANCZOS)
    top = max(0, resized.height - HEIGHT)
    return resized.crop((0, top, WIDTH, top + HEIGHT))


def encode(img: Image.Image, icc: bytes) -> tuple[bytes, int]:
    for quality in QUALITIES:
        buf = BytesIO()
        img.save(
            buf,
            format="JPEG",
            quality=quality,
            optimize=True,
            progressive=True,
            icc_profile=icc,
        )
        if buf.tell() <= MAX_BYTES:
            return buf.getvalue(), quality
    raise SystemExit(f"Could not get under {MAX_BYTES} bytes")


def main():
    if not SOURCE.exists():
        raise SystemExit(f"Missing source image: {SOURCE}")
    with Image.open(SOURCE) as img:
        img = ImageOps.exif_transpose(img)
        img, icc = to_srgb(img)
        data, quality = encode(crop_bottom(img), icc)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes(data)
    print(f"OK {OUTPUT.relative_to(ROOT)} {WIDTH}x{HEIGHT} q{quality} {len(data) // 1024} KB")


if __name__ == "__main__":
    main()
