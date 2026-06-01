"""
Image processing script for Romain's portfolio.
- Crops Facebook chrome (status bar, nav, caption bar)
- Enhances contrast, sharpness, color
- Removes background with rembg (AI model)
- Saves to edited_images/
"""

import io
import os
import sys
from PIL import Image, ImageEnhance, ImageFilter
import numpy as np

# Try importing rembg
try:
    from rembg import remove as rembg_remove
    HAS_REMBG = True
    print("✓ rembg loaded")
except ImportError:
    HAS_REMBG = False
    print("⚠ rembg not available — skipping background removal")

# ── Paths ──────────────────────────────────────────────
SRC_DIR = '/Users/maximelabatut/Desktop/romain/images'
DST_DIR = '/Users/maximelabatut/Desktop/romain/edited_images'
os.makedirs(DST_DIR, exist_ok=True)

# ── Facebook chrome crop (same for all, iPhone 1170x2532 screenshots) ──
TOP    = 228   # removes black status bar + FB photo-viewer header
BOTTOM = 1592  # removes FB caption + reaction bar + home indicator

# ── Per-image config ───────────────────────────────────
# remove_bg: apply AI background removal
# contrast / sharpness / color: enhancement factors
IMAGES = {
    'IMG_1563.PNG': dict(remove_bg=True,  contrast=1.3, sharpness=1.5, color=1.15, brightness=1.05),  # AIDEN
    'IMG_1564.PNG': dict(remove_bg=True,  contrast=1.4, sharpness=1.6, color=1.2,  brightness=1.1),   # Le CLIC'D (dark)
    'IMG_1565.PNG': dict(remove_bg=True,  contrast=1.25,sharpness=1.4, color=1.1,  brightness=1.0),   # Paris est magique
    'IMG_1566.PNG': dict(remove_bg=True,  contrast=1.3, sharpness=1.5, color=1.15, brightness=1.05),  # Nathan
    'IMG_1567.PNG': dict(remove_bg=True,  contrast=1.25,sharpness=1.4, color=1.1,  brightness=1.0),   # Litchi heart
    'IMG_1568.PNG': dict(remove_bg=True,  contrast=1.3, sharpness=1.5, color=1.2,  brightness=1.05),  # Grinch
    'IMG_1569.PNG': dict(remove_bg=True,  contrast=1.25,sharpness=1.4, color=1.1,  brightness=1.0),   # Freestyle Graff
    'IMG_1570.PNG': dict(remove_bg=True,  contrast=1.4, sharpness=1.6, color=1.2,  brightness=1.1),   # Make Art (dark)
    'IMG_1571.PNG': dict(remove_bg=True,  contrast=1.25,sharpness=1.4, color=1.15, brightness=1.0),   # Betty heart
    'IMG_1572.PNG': dict(remove_bg=True,  contrast=1.3, sharpness=1.5, color=1.1,  brightness=1.0),   # Ici c'est Paris
}


def enhance(img: Image.Image, cfg: dict) -> Image.Image:
    """Apply contrast / sharpness / color / brightness enhancements."""
    img = ImageEnhance.Brightness(img).enhance(cfg.get('brightness', 1.0))
    img = ImageEnhance.Contrast(img).enhance(cfg.get('contrast', 1.0))
    img = ImageEnhance.Color(img).enhance(cfg.get('color', 1.0))
    img = ImageEnhance.Sharpness(img).enhance(cfg.get('sharpness', 1.0))
    # Light unsharp mask for crispness
    img = img.filter(ImageFilter.UnsharpMask(radius=1.2, percent=120, threshold=3))
    return img


def pil_to_bytes(img: Image.Image, fmt='PNG') -> bytes:
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()


def process(fname: str, cfg: dict):
    src_path = os.path.join(SRC_DIR, fname)
    out_name = fname.lower().replace('.png', '.png')
    dst_path = os.path.join(DST_DIR, out_name)

    print(f'\n▶  {fname}')

    # 1. Open + crop Facebook chrome
    img = Image.open(src_path).convert('RGB')
    img = img.crop((0, TOP, img.width, BOTTOM))
    print(f'   cropped → {img.size}')

    # 2. Enhance
    img = enhance(img, cfg)
    print(f'   enhanced (contrast={cfg["contrast"]}, sharp={cfg["sharpness"]})')

    # 3. Optional: AI background removal
    if cfg.get('remove_bg') and HAS_REMBG:
        print('   removing background…', end=' ', flush=True)
        raw = pil_to_bytes(img)
        result_bytes = rembg_remove(raw)
        img = Image.open(io.BytesIO(result_bytes)).convert('RGBA')
        print('done')
    else:
        img = img.convert('RGBA')

    # 4. Save as PNG (keep transparency)
    img.save(dst_path, 'PNG', optimize=True)
    kb = os.path.getsize(dst_path) // 1024
    print(f'   saved → {out_name} ({kb} KB, {img.size})')


# ── Run ────────────────────────────────────────────────
print(f'Processing {len(IMAGES)} images…')
for i, (fname, cfg) in enumerate(IMAGES.items(), 1):
    print(f'\n[{i}/{len(IMAGES)}]', end='')
    try:
        process(fname, cfg)
    except Exception as exc:
        print(f'\n   ERROR: {exc}')
        import traceback; traceback.print_exc()

# ── Process logo separately (just invert for dark bg) ──
print('\n▶  logo.PNG')
logo = Image.open(os.path.join(SRC_DIR, 'logo.PNG')).convert('RGBA')
# Make white pixels transparent, keep black strokes
arr = np.array(logo)
# Pixels that are very light (near white) → transparent
r, g, b, a = arr[:,:,0], arr[:,:,1], arr[:,:,2], arr[:,:,3]
light = (r > 200) & (g > 200) & (b > 200)
arr[light, 3] = 0
# Invert dark pixels → white (for use on dark background)
dark = ~light
arr[dark, 0] = 255 - arr[dark, 0]
arr[dark, 1] = 255 - arr[dark, 1]
arr[dark, 2] = 255 - arr[dark, 2]
logo_out = Image.fromarray(arr, 'RGBA')
logo_out.save(os.path.join(DST_DIR, 'logo.png'), 'PNG')
print('   logo saved (inverted, transparent bg)')

print('\n\n✅ All done! Images saved to edited_images/')
