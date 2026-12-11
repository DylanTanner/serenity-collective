# Serenity Collective — Daily Facebook Product Sync Bot

Automatically checks [`https://www.facebook.com/people/FENCE-GD/61597227593786/`](https://www.facebook.com/people/FENCE-GD/61597227593786/) every day, rebrands any `FENCE` / `FENCE GD` text to **`SERENITY™ by Gayathri Dias`**, classifies each new product for **Serenity by Gayathri Dias** or **Serenity by Maleesha**, and publishes it directly to **`https://serenitycollective.shop`** via Cloudflare Pages.

## How It Runs Automatically
- **Schedule:** GitHub Actions workflow [`.github/workflows/daily-fb-sync.yml`](../../.github/workflows/daily-fb-sync.yml) runs automatically every day at **04:00 UTC (9:30 AM Sri Lanka Time)**.
- **Manual 1-Click Sync:** Go to **GitHub → Actions → Daily Facebook Product Sync → Run workflow** anytime you upload a new product to Facebook and want it live immediately (without waiting for the daily schedule).
- **Auto-Deploy:** Whenever new products are found, the workflow verifies `npm run build` passes with zero errors, commits the rebranded photos + [`src/data/synced-products.json`](../../src/data/synced-products.json) + [`scripts/fb-sync/state.json`](./state.json), and pushes to `main`—which automatically deploys to **`https://serenitycollective.shop`** via Cloudflare Pages in ~30 seconds.

## How the Bot Routes Products (`Gayathri` vs `Maleesha`)
The classifier ([`classifier.py`](./classifier.py)) inspects both the **Facebook post caption** and **text printed on the product image (via Tesseract OCR)**:
- **Routes to Serenity by Maleesha (`maleesha`)** if the post caption or poster includes any of:
  - `Maleesha`, `By Maleesha`, `Serenity by Maleesha`, `#SerenityByMaleesha`, `#Maleesha`, `Everyday Essentials`
  - Or Maleesha silhouettes (`cami`, `corset`, `crop top`, `strap top`, `twist front`, `mini skirt`, `split thigh`, `slip dress`, `matching set`, `coastal resort`)
- **Routes to Serenity by Gayathri Dias (`gayathri`)** if the post caption or poster mentions `Gayathri`, `Kaftan`, `Indo-Chic`, `Handloom`, `Overcoat`, `Trouser`, `Zari`, `FENCE`, or by default.

> **Tip for your Facebook team:** Simply include **"Serenity by Maleesha"** (or `#ByMaleesha`) in the caption whenever posting a Maleesha piece, and **"Serenity by Gayathri Dias"** for Gayathri pieces—the bot will automatically route and title each arrival cleanly.

## Automatic Rebranding (`FENCE` → `SERENITY™ by Gayathri Dias`)
- [`rebrand.py`](./rebrand.py) uses deterministic Tesseract OCR + Pillow/NumPy (no local LLMs):
  - Detects `FENCE` / `Luxury FENCE GD` / `by Gayathri Dias` poster headers and replaces them with the transparent `SERENITY™ by Gayathri Dias` logo (bronze-gold on cream backgrounds, champagne-gold with harmonic bokeh inpainting on dark/textured backgrounds).
  - Detects bottom-bar `FENCE by Gayathri Dias` footer text and woven `FENCE` garment collar tags and replaces them cleanly with `SERENITY`.
  - If a newly uploaded photo is already branded `SERENITY` (or is a clean Maleesha lifestyle photo), it is preserved untouched.

## Local Usage & Testing
```bash
# Dry-run without modifying the website
python3 scripts/fb-sync/sync_facebook.py --dry-run

# Run a real sync locally
python3 scripts/fb-sync/sync_facebook.py

# Re-seed deduplication state from all currently published photos
python3 scripts/fb-sync/sync_facebook.py --seed-existing
```

## Optional: If Facebook Ever Requires Login for Scraping
Facebook sometimes rate-limits anonymous cloud IP views. If a GitHub Actions run ever logs `Discovered 0 photo links`, export your Facebook browser cookies as JSON and save them as a GitHub Repository Secret named **`FB_COOKIES_JSON`** under **GitHub → Settings → Secrets and variables → Actions**. The bot automatically detects and uses `FB_COOKIES_JSON` when present.
