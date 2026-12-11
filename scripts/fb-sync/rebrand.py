#!/usr/bin/env python3
"""
Automatic deterministic OCR-driven FENCE -> SERENITY™ by Gayathri Dias image rebrander.

Uses Tesseract OCR (`tesseract <img_path> stdout --psm 11 tsv`) to locate any
occurrences of FENCE / FENCE GD branding (poster header lockup, bottom footer bar,
or garment woven collar tag) and replaces them cleanly using Pillow + NumPy
(feathered bilinear background reconstruction or multi-scale harmonic text-stroke
inpainting for bokeh/textured dark backgrounds).

Zero local LLMs or generative models are used.
"""

import os
import re
import shutil
import subprocess
import tempfile
from typing import Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT_LOGO_PATH = os.path.join(REPO_ROOT, "public", "images", "serenity-logo.png")

CANDIDATE_FONTS = [
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
]


def _get_bold_font(size: int):
    for fp in CANDIDATE_FONTS:
        if os.path.exists(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()


def make_logo_variants(logo_path: str = DEFAULT_LOGO_PATH) -> Tuple[Image.Image, Image.Image]:
    """Return tightly cropped (light_bg_logo, dark_bg_champagne_gold_logo) RGBA images."""
    base = Image.open(logo_path).convert("RGBA")
    arr = np.array(base, dtype=np.float32)
    ys, xs = np.where(arr[:, :, 3] > 15)
    base_cropped = base.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))

    dark_arr = np.array(base_cropped, dtype=np.float32)
    r, g, b, a = dark_arr[:, :, 0], dark_arr[:, :, 1], dark_arr[:, :, 2], dark_arr[:, :, 3]
    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    t = np.clip((lum - 0.12) / 0.55, 0.0, 1.0)
    out_arr = np.stack([224.0 + t * 28.0, 191.0 + t * 40.0, 128.0 + t * 52.0, a], axis=-1)
    dark_logo = Image.fromarray(out_arr.clip(0, 255).astype(np.uint8), mode="RGBA")
    return base_cropped, dark_logo


def run_ocr_tsv(img: Image.Image) -> Tuple[List[Dict], str]:
    """
    Run Tesseract OCR (`--psm 11 tsv`) on the image and return:
      - words: list of dicts {text, left, top, width, height, conf}
      - full_text: joined readable text extracted from the poster
    Returns ([], "") cleanly if `tesseract` binary is not installed.
    """
    if not shutil.which("tesseract"):
        return [], ""

    words: List[Dict] = []
    seen = set()

    def _run_pass(target_img: Image.Image, psm: int = 11):
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tf:
            tmp_path = tf.name
        try:
            target_img.save(tmp_path, "PNG")
            proc = subprocess.run(
                ["tesseract", tmp_path, "stdout", "--psm", str(psm), "tsv"],
                capture_output=True,
                text=True,
                timeout=30,
            )
            if proc.returncode != 0:
                return
            lines = proc.stdout.splitlines()
            for line in lines[1:]:
                parts = line.split("\t")
                if len(parts) < 12:
                    continue
                txt = parts[11].strip()
                if not txt:
                    continue
                try:
                    conf = float(parts[10])
                    left, top, width, height = int(parts[6]), int(parts[7]), int(parts[8]), int(parts[9])
                except ValueError:
                    continue
                if conf < 20 or width <= 2 or height <= 2:
                    continue
                key = (txt.lower(), left // 8, top // 8)
                if key not in seen:
                    seen.add(key)
                    words.append({
                        "text": txt,
                        "left": left,
                        "top": top,
                        "width": width,
                        "height": height,
                        "right": left + width,
                        "bottom": top + height,
                        "conf": conf,
                    })
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    # Pass 1: original RGB
    _run_pass(img, psm=11)
    # Pass 2: inverted image (improves gold-on-dark-espresso detection)
    inv = Image.fromarray(255 - np.array(img.convert("RGB")))
    _run_pass(inv, psm=11)

    words.sort(key=lambda w: (w["top"] // 25, w["left"]))
    full_text = " ".join(w["text"] for w in words)
    return words, full_text


def _is_fence_token(txt: str) -> bool:
    clean = re.sub(r"[^A-Za-z]", "", txt).upper()
    return clean in {"FENCE", "FENCEGD", "FENC"} or clean.startswith("FENCE")


def _is_lockup_companion(txt: str) -> bool:
    clean = re.sub(r"[^A-Za-z]", "", txt).upper()
    return clean in {"GD", "BY", "GAYATHRI", "DIAS", "LUXURY", "TM", "R"}


def _bilinear_patch_fill(img_np: np.ndarray, x0: int, y0: int, x1: int, y1: int, edge_mode: str = "all") -> np.ndarray:
    H, W, _ = img_np.shape
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(W, x1), min(H, y1)
    pw, ph = x1 - x0, y1 - y0
    if pw <= 0 or ph <= 0:
        return img_np[y0:y1, x0:x1].copy()

    band = 10
    top_strip = np.median(img_np[max(0, y0 - band):max(1, y0), x0:x1], axis=0)
    bot_strip = np.median(img_np[min(H - 1, y1):min(H, y1 + band), x0:x1], axis=0)
    lft_strip = np.median(img_np[y0:y1, max(0, x0 - band):max(1, x0)], axis=1)
    rgt_strip = np.median(img_np[y0:y1, min(W - 1, x1):min(W, x1 + band)], axis=1)

    u = np.linspace(0.0, 1.0, pw, dtype=np.float32)[None, :, None]
    v = np.linspace(0.0, 1.0, ph, dtype=np.float32)[:, None, None]
    horiz = lft_strip[:, None, :] * (1.0 - u) + rgt_strip[:, None, :] * u
    vert = top_strip[None, :, :] * (1.0 - v) + bot_strip[None, :, :] * v

    if edge_mode == "lr":
        patch = horiz * 0.90 + vert * 0.10
    elif edge_mode == "right":
        patch = vert * 0.55 + np.broadcast_to(rgt_strip[:, None, :], (ph, pw, 3)) * 0.45
    elif edge_mode == "left":
        patch = vert * 0.55 + np.broadcast_to(lft_strip[:, None, :], (ph, pw, 3)) * 0.45
    else:
        patch = 0.5 * horiz + 0.5 * vert

    return np.clip(patch, 0, 255).astype(np.uint8)


def _erase_box_feathered(
    img: Image.Image,
    box_px: Tuple[int, int, int, int],
    edge_mode: str = "lr",
    pad_px: int = 12,
    feather_r: int = 7,
) -> Image.Image:
    W, H = img.size
    cx0, cy0, cx1, cy1 = box_px
    cx0, cy0 = max(0, cx0), max(0, cy0)
    cx1, cy1 = min(W, cx1), min(H, cy1)
    ex0, ey0 = max(0, cx0 - pad_px), max(0, cy0 - pad_px)
    ex1, ey1 = min(W, cx1 + pad_px), min(H, cy1 + pad_px)

    img_np = np.array(img.convert("RGB"), dtype=np.float32)
    patch_np = _bilinear_patch_fill(img_np, ex0, ey0, ex1, ey1, edge_mode=edge_mode)
    patch_img = Image.fromarray(patch_np, mode="RGB").filter(ImageFilter.GaussianBlur(radius=5))

    mw, mh = ex1 - ex0, ey1 - ey0
    mask = Image.new("L", (mw, mh), 0)
    draw = ImageDraw.Draw(mask)
    ix0, iy0 = cx0 - ex0, cy0 - ey0
    ix1, iy1 = cx1 - ex0, cy1 - ey0
    draw.rectangle([max(0, ix0 - 2), max(0, iy0 - 2), min(mw, ix1 + 2), min(mh, iy1 + 2)], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(radius=feather_r))
    ImageDraw.Draw(mask).rectangle([ix0, iy0, ix1, iy1], fill=255)

    out = img.copy()
    out.paste(patch_img, (ex0, ey0), mask)
    return out


def _harmonic_inpaint(img_rgb: Image.Image, mask_bool: np.ndarray) -> Image.Image:
    arr = np.array(img_rgb, dtype=np.float32)
    ys, xs = np.where(mask_bool)
    if len(ys) == 0:
        return img_rgb
    pad = 24
    y0, y1 = max(0, int(ys.min()) - pad), min(arr.shape[0], int(ys.max()) + pad + 1)
    x0, x1 = max(0, int(xs.min()) - pad), min(arr.shape[1], int(xs.max()) + pad + 1)
    sub = arr[y0:y1, x0:x1].copy()
    m = mask_bool[y0:y1, x0:x1]
    if (~m).sum() == 0:
        return img_rgb
    sub[m] = sub[~m].mean(axis=0)
    for sigma in [16, 8, 4, 2, 1]:
        steps = 10 if sigma >= 4 else 18
        for _ in range(steps):
            pil = Image.fromarray(np.clip(sub, 0, 255).astype(np.uint8))
            blurred = np.array(pil.filter(ImageFilter.GaussianBlur(sigma)), dtype=np.float32)
            sub[m] = blurred[m]
    arr[y0:y1, x0:x1] = sub
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def _sample_perimeter_stats(img_np: np.ndarray, box_px: Tuple[int, int, int, int]) -> Tuple[float, float]:
    H, W, _ = img_np.shape
    x0, y0, x1, y1 = box_px
    band = 12
    strips = []
    if y0 > 2:
        strips.append(img_np[max(0, y0 - band):y0, max(0, x0):min(W, x1)].reshape(-1, 3))
    if x0 > 2:
        strips.append(img_np[max(0, y0):min(H, y1), max(0, x0 - band):x0].reshape(-1, 3))
    if x1 < W - 2:
        strips.append(img_np[max(0, y0):min(H, y1), x1:min(W, x1 + band)].reshape(-1, 3))
    if not strips:
        return 220.0, 5.0
    pts = np.concatenate(strips, axis=0)
    luma = 0.299 * pts[:, 0] + 0.587 * pts[:, 1] + 0.114 * pts[:, 2]
    return float(np.median(luma)), float(np.std(luma))


def _stamp_logo(img: Image.Image, logo_rgba: Image.Image, cx: int, cy: int, target_w: int, dark_bg: bool) -> Image.Image:
    target_w = max(48, target_w)
    scale = target_w / logo_rgba.width
    target_h = max(18, int(round(logo_rgba.height * scale)))
    resized = logo_rgba.resize((target_w, target_h), Image.Resampling.LANCZOS)
    x = int(round(cx - target_w / 2))
    y = int(round(cy - target_h / 2))
    x = max(6, min(img.width - target_w - 6, x))
    y = max(6, min(img.height - target_h - 6, y))

    canvas = img.convert("RGBA")
    if dark_bg:
        shadow = Image.new("RGBA", (target_w, target_h), (12, 8, 4, 0))
        shadow.putalpha(resized.getchannel("A").point(lambda p: int(p * 0.48)))
        shadow = shadow.filter(ImageFilter.GaussianBlur(radius=3))
        canvas.alpha_composite(shadow, (x + 1, y + 2))
    canvas.alpha_composite(resized, (x, y))
    return canvas.convert("RGB")


def rebrand_image_if_needed(
    src_path: str,
    dst_path: str,
    logo_path: str = DEFAULT_LOGO_PATH,
) -> Dict:
    """
    Inspect `src_path` with Tesseract OCR. If any `FENCE` branding is found
    (poster lockup, bottom footer text, or collar label), replace it cleanly with
    `SERENITY™ by Gayathri Dias` and save to `dst_path`.
    Otherwise copy/save the clean image directly to `dst_path`.

    Returns metadata dict:
      { "rebranded": bool, "ocr_text": str, "regions_replaced": int }
    """
    img = Image.open(src_path).convert("RGB")
    W, H = img.size
    words, full_text = run_ocr_tsv(img)

    fence_hits = [w for w in words if _is_fence_token(w["text"])]
    if not fence_hits:
        img.save(dst_path, "JPEG", quality=92, optimize=True)
        return {"rebranded": False, "ocr_text": full_text, "regions_replaced": 0}

    logo_light, logo_dark = make_logo_variants(logo_path)
    out = img.copy()
    replaced = 0
    handled_centers: List[Tuple[int, int]] = []

    # Sort largest FENCE hits first (primary header lockup before smaller labels)
    fence_hits.sort(key=lambda w: w["width"] * w["height"], reverse=True)

    for hit in fence_hits:
        hc_x = (hit["left"] + hit["right"]) // 2
        hc_y = (hit["top"] + hit["bottom"]) // 2
        if any(abs(hc_x - px) < 90 and abs(hc_y - py) < 70 for px, py in handled_centers):
            continue
        handled_centers.append((hc_x, hc_y))

        # Case 1: Bottom footer text (e.g. "FENCE by Gayathri Dias" in bottom 14% bar)
        if hit["top"] > H * 0.86 and hit["height"] < H * 0.045:
            line_words = [
                w for w in words
                if abs(w["top"] - hit["top"]) < hit["height"] * 1.4
                and w["left"] >= hit["left"] - 20
                and w["right"] <= min(W, hit["right"] + hit["width"] * 3.5)
            ]
            x0 = max(0, min(w["left"] for w in line_words) - 6)
            y0 = max(0, min(w["top"] for w in line_words) - 5)
            x1 = min(W, max(w["right"] for w in line_words) + 12)
            y1 = min(H, max(w["bottom"] for w in line_words) + 5)

            arr = np.array(out, dtype=np.float32)
            bg_sample = arr[max(0, y0 - 6):max(1, y0 - 1), x0:x1]
            bg_col = tuple(int(v) for v in np.median(bg_sample.reshape(-1, 3), axis=0))
            bg_luma = 0.299 * bg_col[0] + 0.587 * bg_col[1] + 0.114 * bg_col[2]
            fg_col = (246, 246, 248) if bg_luma < 130 else (46, 40, 34)

            draw = ImageDraw.Draw(out)
            draw.rectangle([x0, y0, x1, y1], fill=bg_col)
            fs = max(14, int((y1 - y0) * 0.72))
            font = _get_bold_font(fs)
            text = "SERENITY by Gayathri Dias"
            bbox = draw.textbbox((0, 0), text, font=font)
            while (bbox[2] - bbox[0]) > max(60, (x1 - x0)) and fs > 12:
                fs -= 1
                font = _get_bold_font(fs)
                bbox = draw.textbbox((0, 0), text, font=font)
            tx = x0 + 2
            ty = y0 + ((y1 - y0) - (bbox[3] - bbox[1])) // 2 - bbox[1]
            draw.text((tx, ty), text, fill=fg_col, font=font)
            replaced += 1
            continue

        # Case 2: Small woven collar neck label inside garment photo
        if hit["width"] < W * 0.13 and hit["height"] < H * 0.035 and H * 0.12 < hit["top"] < H * 0.65:
            x0 = max(0, hit["left"] - 14)
            y0 = max(0, hit["top"] - 8)
            x1 = min(W, hit["right"] + 14)
            y1 = min(H, hit["bottom"] + 8)
            arr = np.array(out, dtype=np.float32)
            patch = arr[y0:y1, x0:x1].reshape(-1, 3)
            lums = 0.299 * patch[:, 0] + 0.587 * patch[:, 1] + 0.114 * patch[:, 2]
            bright = patch[lums >= np.percentile(lums, 75)]
            ribbon = tuple(int(v) for v in np.median(bright, axis=0))
            draw = ImageDraw.Draw(out)
            draw.rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - 2], fill=ribbon)
            fs = max(9, int((y1 - y0) * 0.5))
            font = _get_bold_font(fs)
            bbox = draw.textbbox((0, 0), "SERENITY", font=font)
            while (bbox[2] - bbox[0]) > (x1 - x0) - 10 and fs > 8:
                fs -= 1
                font = _get_bold_font(fs)
                bbox = draw.textbbox((0, 0), "SERENITY", font=font)
            tx = x0 + ((x1 - x0) - (bbox[2] - bbox[0])) // 2 - bbox[0]
            ty = y0 + ((y1 - y0) - (bbox[3] - bbox[1])) // 2 - bbox[1]
            draw.text((tx, ty), "SERENITY", fill=(46, 40, 34), font=font)
            replaced += 1
            continue

        # Case 3: Primary poster brand lockup (FENCE / Luxury FENCE GD / by Gayathri Dias)
        fh = max(hit["height"], 28)
        fw = max(hit["width"], 80)
        cluster = [hit]
        for w in words:
            if w is hit:
                continue
            if not _is_lockup_companion(w["text"]):
                continue
            # Within vertical/horizontal neighborhood of FENCE header
            if (
                w["top"] >= hit["top"] - fh * 1.9
                and w["bottom"] <= hit["bottom"] + fh * 2.1
                and w["left"] >= hit["left"] - fw * 0.55
                and w["right"] <= hit["right"] + fw * 0.65
            ):
                cluster.append(w)

        bx0 = max(4, min(w["left"] for w in cluster) - int(fh * 0.35))
        by0 = max(4, min(w["top"] for w in cluster) - int(fh * 0.35))
        bx1 = min(W - 4, max(w["right"] for w in cluster) + int(fh * 0.45))
        by1 = min(H - 4, max(w["bottom"] for w in cluster) + int(fh * 0.42))

        img_np = np.array(out, dtype=np.float32)
        bg_luma, bg_std = _sample_perimeter_stats(img_np, (bx0, by0, bx1, by1))
        is_dark = bg_luma < 118.0

        if is_dark and bg_std > 14.0:
            # Textured/bokeh dark background: harmonic text-stroke inpainting keeps foliage/lights intact
            luma_map = 0.299 * img_np[:, :, 0] + 0.587 * img_np[:, :, 1] + 0.114 * img_np[:, :, 2]
            m = np.zeros((H, W), dtype=bool)
            thresh = max(78.0, bg_luma + 28.0)
            m[by0:by1, bx0:bx1] = luma_map[by0:by1, bx0:bx1] > thresh
            m_dil = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))) > 128
            out = _harmonic_inpaint(out, m_dil)
        else:
            # Smooth cream or dark espresso studio wall: clean horizontal feathered erase
            edge_mode = "lr" if not is_dark else "all"
            out = _erase_box_feathered(out, (bx0, by0, bx1, by1), edge_mode=edge_mode, pad_px=12, feather_r=7)

        cx = (bx0 + bx1) // 2
        cy = (by0 + by1) // 2
        target_w = min(int((bx1 - bx0) * 0.96), int(W * 0.44))
        out = _stamp_logo(out, logo_dark if is_dark else logo_light, cx, cy, target_w, dark_bg=is_dark)
        replaced += 1

    out.save(dst_path, "JPEG", quality=92, optimize=True)
    return {"rebranded": replaced > 0, "ocr_text": full_text, "regions_replaced": replaced}


if __name__ == "__main__":
    import sys
    if len(sys.argv) >= 3:
        res = rebrand_image_if_needed(sys.argv[1], sys.argv[2])
        print(res)
    else:
        print("Usage: rebrand.py <input_image> <output_image>")
