#!/usr/bin/env python3
"""
Deterministic Maison (Serenity by Gayathri Dias vs Serenity by Maleesha) and
product metadata classifier for newly scraped Facebook posts.

Zero local LLMs used: combines Facebook caption keywords, OCR text extracted
from product graphics, and dominant garment palette sampling.
"""

import re
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image


MALEESHA_EXPLICIT = [
    "maleesha",
    "serenity by maleesha",
    "by maleesha",
    "#maleesha",
    "#serenitybymaleesha",
    "everyday essentials",
]

GAYATHRI_EXPLICIT = [
    "gayathri",
    "by gayathri",
    "fence gd",
    "fence by gayathri",
    "serenity by gayathri",
    "#gayathri",
    "#serenitybygayathri",
]

MALEESHA_SILHOUETTES = [
    "cami",
    "corset",
    "crop top",
    "strap top",
    "twist front",
    "mini skirt",
    "split thigh",
    "slip dress",
    "coastal resort",
    "matching set",
    "casual piece",
    "bustier",
    "sundress",
    "midi slip",
    "resort dress",
]

GAYATHRI_SILHOUETTES = [
    "kaftan",
    "indo-chic",
    "indo chic",
    "overcoat",
    "handloom",
    "zari",
    "batik",
    "brocade",
    "kurta",
    "kaftan trouser",
]


NAMED_COLORS: List[Tuple[str, Tuple[int, int, int]]] = [
    ("Obsidian Black", (28, 28, 30)),
    ("Charcoal Slate", (70, 74, 82)),
    ("Warm Ivory", (240, 232, 216)),
    ("Champagne Sand", (218, 195, 160)),
    ("Antique Gold", (184, 146, 84)),
    ("Saffron Mustard", (212, 164, 34)),
    ("Apricot Peach", (236, 188, 140)),
    ("Blush Rose", (232, 168, 186)),
    ("Dusty Mauve", (152, 108, 118)),
    ("Royal Plum", (112, 30, 82)),
    ("Crimson Coral", (196, 68, 66)),
    ("Deep Emerald", (20, 96, 68)),
    ("Lime Chartreuse", (142, 178, 26)),
    ("Forest Green", (32, 82, 48)),
    ("Sky Azure", (118, 188, 230)),
    ("Royal Cobalt", (24, 92, 198)),
    ("Midnight Navy", (28, 38, 84)),
    ("Warm Camel", (196, 152, 106)),
    ("Cocoa Mocha", (102, 74, 62)),
]


def _closest_color_name(rgb: Tuple[int, int, int]) -> str:
    r, g, b = rgb
    best_name = "Champagne Sand"
    best_dist = 1e9
    for name, (cr, cg, cb) in NAMED_COLORS:
        d = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
        if d < best_dist:
            best_dist = d
            best_name = name
    return best_name


def extract_swatches(image_path: str) -> Tuple[List[str], str]:
    """Sample 3 representative garment hex swatches from the central region of the image."""
    try:
        im = Image.open(image_path).convert("RGB")
        W, H = im.size
        # Focus on center garment area (skip outer 15% border/header/footer)
        crop = im.crop((int(W * 0.18), int(H * 0.24), int(W * 0.82), int(H * 0.82)))
        crop.thumbnail((120, 120), Image.Resampling.LANCZOS)
        pal = crop.quantize(colors=8, method=Image.Quantize.MEDIANCUT).convert("RGB")
        counts = pal.getcolors(maxcolors=16) or []
        counts.sort(reverse=True, key=lambda x: x[0])

        swatches: List[str] = []
        primary_rgb: Tuple[int, int, int] = (218, 195, 160)
        for _, (r, g, b) in counts:
            hex_c = f"#{r:02X}{g:02X}{b:02X}"
            if not swatches:
                primary_rgb = (r, g, b)
            # Keep distinct hues
            if all(
                abs(r - int(h[1:3], 16)) + abs(g - int(h[3:5], 16)) + abs(b - int(h[5:7], 16)) > 48
                for h in swatches
            ):
                swatches.append(hex_c)
            if len(swatches) == 3:
                break

        while len(swatches) < 3:
            swatches.append("#DFCBB2")
        return swatches, _closest_color_name(primary_rgb)
    except Exception:
        return ["#DFCBB2", "#F7F3ED", "#B5945B"], "Champagne Sand"


def classify_maison(caption: str, ocr_text: str) -> str:
    """
    Determine whether a Facebook product belongs to 'maleesha' or 'gayathri'.
    Explicit designer/brand tags always take precedence over silhouette heuristics.
    """
    cap_low = (caption or "").lower()
    ocr_low = (ocr_text or "").lower()
    combined = f"{cap_low}\n{ocr_low}"

    # 1. Explicit Maleesha signal in caption or poster graphic
    if any(k in combined for k in MALEESHA_EXPLICIT):
        return "maleesha"

    # 2. Explicit Gayathri signal in caption (higher priority than generic page name in OCR)
    if any(k in cap_low for k in GAYATHRI_EXPLICIT):
        return "gayathri"

    # 3. Silhouette scoring across caption + poster OCR
    m_score = sum(2 for k in MALEESHA_SILHOUETTES if k in combined)
    g_score = sum(2 for k in GAYATHRI_SILHOUETTES if k in combined)

    if m_score > g_score and m_score >= 2:
        return "maleesha"

    return "gayathri"


def classify_category_and_edit(maison: str, caption: str, ocr_text: str) -> Tuple[str, str, str]:
    """Return (category, edit, silhouette) matching src/data/catalog.ts types."""
    combined = f"{caption or ''}\n{ocr_text or ''}".lower()

    if maison == "maleesha":
        if "dress" in combined or "slip" in combined:
            sil = "Fluid Everyday Resort Dress"
        elif "skirt" in combined or "set" in combined or "co-ord" in combined:
            sil = "Chic Matching Two-Piece Set"
        elif "top" in combined or "cami" in combined:
            sil = "Versatile Everyday Separate Top"
        else:
            sil = "Thoughtfully Curated Everyday Essential"
        return "Coastal Resort", "Everyday Essentials Edit", sil

    # Gayathri Dias categories
    if "kaftan trouser" in combined or ("trouser" in combined and "kaftan" not in combined.replace("kaftan trouser", "")):
        return "Trousers", "The Handloom & Heritage Edit", "Relaxed Elasticated-Cuff Kaftan Trouser"
    if any(k in combined for k in ["overcoat", "cape", "shrug", "longline jacket", "coat"]):
        return "Outerwear", "Luxury Overcoat Collection", "H-Line Longline Open Overcoat"
    if any(k in combined for k in ["indo-chic", "indo chic", "embroidered", "festive", "brocade", "zari"]):
        return "Indo-Chic", "Elegant Indo-Chic Collection", "Artisanal Embroidered Indo-Chic Silhouette"
    if any(k in combined for k in ["kaftan set", "two-piece", "2-piece", "with trouser", "matching trouser", "co-ord"]):
        return "Two-Piece Sets", "The Champagne & Resort Edit", "Flowing Kaftan & Matching Trouser Set"
    if "handloom" in combined:
        return "Kaftans", "The Handloom & Heritage Edit", "Breathable Artisanal Handloom Kaftan"
    return "Kaftans", "Latest Atelier Arrival", "Fluid Draped Signature Kaftan"


def infer_fabric(maison: str, caption: str, ocr_text: str) -> str:
    combined = f"{caption or ''}\n{ocr_text or ''}".lower()
    if "silk-linen" in combined or ("silk" in combined and "linen" in combined):
        return "Silk-Linen Blend"
    if "handloom" in combined:
        return "Artisanal Breathable Handloom Weave"
    if "satin" in combined:
        return "Flowing Liquid Satin"
    if "linen" in combined:
        return "Breathable Pure Linen Blend"
    if "cotton" in combined:
        return "Breathable Fine Woven Cotton"
    if "silk" in combined:
        return "Luminous Silk Blend"
    if "batik" in combined:
        return "Batik-Inspired Tropical Resort Weave"
    if "jacquard" in combined or "brocade" in combined:
        return "Woven Jacquard Brocade"
    return "Soft Breathable Everyday Weave" if maison == "maleesha" else "Curated Atelier Woven Blend"


def _sanitize_brand_text(text: str) -> str:
    """Replace any FENCE / FENCE GD text inside scraped Facebook captions with Serenity."""
    out = re.sub(r"\bFENCE\s*GD\b", "Serenity", text, flags=re.IGNORECASE)
    out = re.sub(r"\bFENCE\s+by\s+Gayathri\s+Dias\b", "Serenity by Gayathri Dias", out, flags=re.IGNORECASE)
    out = re.sub(r"\bFENCE[®™]?\b", "Serenity", out, flags=re.IGNORECASE)
    return out


def extract_clean_title(caption: str, ocr_text: str, color_name: str, category: str, maison: str) -> str:
    """Derive a boutique-grade product title from caption, falling back cleanly to Color + Silhouette."""
    cleaned = _sanitize_brand_text(caption or "")
    skip_patterns = (
        "http",
        "077",
        "011",
        "269",
        "madiwela",
        "thalawathugoda",
        "order online",
        "online order",
        "whatsapp",
        "follow us",
        "elegance in every look",
        "log in",
        "facebook",
        "#",
    )

    for raw_line in re.split(r"[\n|•]+", cleaned):
        # Strip leading brand prefix (e.g. "Serenity by Maleesha — ", "Serenity by Gayathri Dias: ", "Serenity ")
        line = re.sub(
            r"^\s*Serenity(?:\s+by\s+(?:Gayathri\s+Dias|Maleesha))?\s*[-—–:|]*\s*",
            "",
            raw_line,
            flags=re.IGNORECASE,
        )
        line = re.sub(r"[^\w\s&'-]", " ", line).strip()
        line = re.sub(r"\s+", " ", line)
        low = line.lower()
        if len(line) < 8 or len(line) > 68:
            continue
        if any(p in low for p in skip_patterns):
            continue
        return line.title() if line.islower() or line.isupper() else line

    # Fallback: crisp boutique title from dominant garment color + category
    if maison == "maleesha":
        return f"{color_name} Everyday Essential"
    suffix_map = {
        "Two-Piece Sets": "Kaftan Set",
        "Indo-Chic": "Indo-Chic Kaftan",
        "Outerwear": "Embroidered Overcoat",
        "Trousers": "Signature Kaftan Trouser",
        "Kaftans": "Signature Kaftan",
    }
    return f"{color_name} {suffix_map.get(category, 'Atelier Kaftan')}"


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:56] or "new-arrival"


def build_product_entry(
    post_id: str,
    caption: str,
    ocr_text: str,
    image_web_paths: List[str],
    primary_disk_path: str,
) -> Dict:
    """Construct a complete `Product` JSON object ready for src/data/synced-products.json."""
    maison = classify_maison(caption, ocr_text)
    maison_label = "Serenity by Maleesha" if maison == "maleesha" else "Serenity by Gayathri Dias"
    category, edit, silhouette = classify_category_and_edit(maison, caption, ocr_text)
    swatches, color_name = extract_swatches(primary_disk_path)
    fabric = infer_fabric(maison, caption, ocr_text)
    title = extract_clean_title(caption, ocr_text, color_name, category, maison)

    prefix = "ml" if maison == "maleesha" else "gd"
    short_id = re.sub(r"[^a-zA-Z0-9]", "", post_id)[-8:] or "fbnew"
    slug = f"{slugify(title)}-{short_id.lower()}"
    prod_id = f"{prefix}-fb-{short_id.lower()}"

    sanitized_cap = _sanitize_brand_text(caption or "").strip()
    # Keep first clean prose paragraph if meaningful, otherwise compose house description
    desc_lines = [
        ln.strip()
        for ln in sanitized_cap.splitlines()
        if ln.strip()
        and not ln.strip().startswith("#")
        and "http" not in ln.lower()
        and "0777" not in ln
        and "011" not in ln
        and "log in" not in ln.lower()
        and len(ln.strip()) > 25
    ]
    if desc_lines:
        description = " ".join(desc_lines[:2])[:320]
    elif maison == "maleesha":
        description = (
            f"A thoughtfully curated new arrival from Serenity by Maleesha in {color_name.lower()}. "
            f"Designed for effortless comfort, simplicity, and timeless everyday elegance."
        )
    else:
        description = (
            f"A newly released {edit.lower()} silhouette from Serenity by Gayathri Dias in {color_name.lower()}, "
            f"tailored in {fabric.lower()} from our Madiwela atelier."
        )

    craft_notes = (
        [
            f"Crafted in {fabric.lower()} for breathable everyday comfort",
            f"Finished in signature {color_name.lower()} palette",
            "Available in standard sizes or custom tailored fit via concierge",
        ]
        if maison == "maleesha"
        else [
            f"Small-batch {edit.lower()} craftsmanship from our Madiwela atelier",
            f"Tailored in {fabric.lower()} in {color_name.lower()}",
            "Available to order via WhatsApp, boutique phone, or private appointment",
        ]
    )

    return {
        "id": prod_id,
        "slug": slug,
        "name": title,
        "maison": maison,
        "maisonLabel": maison_label,
        "category": category,
        "edit": edit,
        "fabric": fabric,
        "colorName": color_name,
        "swatches": swatches,
        "silhouette": silhouette,
        "badge": "New · By Maleesha" if maison == "maleesha" else "New Arrival",
        "image": image_web_paths[0],
        "gallery": image_web_paths,
        "description": description,
        "craftNotes": craft_notes,
        "care": "Gentle cold hand wash or dry clean recommended. Steam lightly on reverse.",
        "sizes": ["XS", "S", "M", "L", "XL", "Custom Fit"],
        "pairWithIds": (
            ["ml-azure-floral-coord", "ml-blush-toile-slip"]
            if maison == "maleesha"
            else ["gd-kaftan-trouser", "gd-apricot-indochic", "gd-champagne-zari-set"]
        ),
    }
