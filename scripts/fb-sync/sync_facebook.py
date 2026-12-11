#!/usr/bin/env python3
"""
Daily Facebook-to-Website Product Sync Bot for SERENITY™ Collective.

Scrapes https://www.facebook.com/people/FENCE-GD/61597227593786/ via headless Chrome CDP
(zero external pip scraper dependencies — works locally and on GitHub Actions ubuntu-latest):
  1. Checks the latest posts & photo uploads on the Facebook page
  2. Groups multi-photo albums by Facebook post/set ID (`pcb.<id>`)
  3. Skips any photo/post already live on the website using 3-layer deduplication:
       - Facebook fbid / post ID
       - File MD5 hash
       - Perceptual dHash (Hamming distance <= 8 against all existing site & synced images)
  4. Rebrands any `FENCE` / `FENCE GD` branding to `SERENITY™ by Gayathri Dias` via OCR + Pillow
  5. Classifies whether each new product belongs to `gayathri` or `maleesha`
  6. Saves images to `public/images/`, prepends entries to `src/data/synced-products.json`,
     and updates `scripts/fb-sync/state.json`.

Supports optional `FB_COOKIES_JSON` environment variable (JSON list of cookie dicts)
for authenticated browsing if Facebook ever restricts public page viewing.
"""

import argparse
import base64
import glob
import hashlib
import json
import os
import re
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

import numpy as np
from PIL import Image

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
PUBLIC_IMAGES_DIR = os.path.join(REPO_ROOT, "public", "images")
SYNCED_JSON_PATH = os.path.join(REPO_ROOT, "src", "data", "synced-products.json")
STATE_PATH = os.path.join(SCRIPT_DIR, "state.json")

FB_PAGE_URL = "https://www.facebook.com/people/FENCE-GD/61597227593786/"
FB_PHOTOS_URL = "https://www.facebook.com/people/FENCE-GD/61597227593786/?sk=photos"

sys.path.insert(0, SCRIPT_DIR)
from classifier import build_product_entry, slugify  # noqa: E402
from rebrand import rebrand_image_if_needed  # noqa: E402


# ---------------------------------------------------------------------------
# Minimal Zero-Dependency Chrome DevTools Protocol (CDP) Client
# ---------------------------------------------------------------------------
class SimpleCDP:
    def __init__(self, ws_url: str):
        assert ws_url.startswith("ws://")
        rest = ws_url[5:]
        hostport, path = rest.split("/", 1)
        host, port = hostport.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=35)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {hostport}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise RuntimeError("CDP WebSocket handshake failed")
            buf += chunk
        self.buf = buf.split(b"\r\n\r\n", 1)[1]
        self.msg_id = 0

    def _recv_exact(self, n: int) -> bytes:
        while len(self.buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise EOFError("CDP socket closed")
            self.buf += chunk
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def _send_text(self, text: str):
        data = text.encode("utf-8")
        mask = os.urandom(4)
        header = bytearray([0x81])
        length = len(data)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        header.extend(mask)
        self.sock.sendall(bytes(header) + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def _recv_frame(self) -> str:
        chunks = []
        while True:
            b1, b2 = self._recv_exact(2)
            fin = (b1 & 0x80) != 0
            opcode = b1 & 0x0F
            masked = (b2 & 0x80) != 0
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._recv_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._recv_exact(8))[0]
            mask = self._recv_exact(4) if masked else None
            payload = self._recv_exact(length)
            if mask:
                payload = bytes(b ^ mask[i % 4] for i, b in enumerate(payload))
            if opcode == 8:
                raise EOFError("CDP close frame")
            if opcode == 9:
                continue
            chunks.append(payload)
            if fin:
                return b"".join(chunks).decode("utf-8", errors="replace")

    def call(self, method: str, params: Optional[Dict] = None) -> Dict:
        self.msg_id += 1
        mid = self.msg_id
        self._send_text(json.dumps({"id": mid, "method": method, "params": params or {}}))
        while True:
            raw = self._recv_frame()
            if not raw.startswith("{"):
                continue
            msg = json.loads(raw)
            if msg.get("id") == mid:
                if "error" in msg:
                    raise RuntimeError(f"CDP error in {method}: {msg['error']}")
                return msg.get("result", {})

    def eval_js(self, expr: str, await_promise: bool = True):
        res = self.call(
            "Runtime.evaluate",
            {"expression": expr, "returnByValue": True, "awaitPromise": await_promise},
        )
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS error: {res['exceptionDetails']}")
        return res.get("result", {}).get("value")

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


def _find_chrome_binary() -> str:
    for cand in ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]:
        found = shutil.which(cand)
        if found:
            return found
    raise RuntimeError("No Chrome/Chromium binary found in PATH")


def start_headless_chrome(port: int = 9235) -> Tuple[subprocess.Popen, str, str]:
    chrome_bin = _find_chrome_binary()
    profile_dir = tempfile.mkdtemp(prefix="serenity_fb_bot_")
    proc = subprocess.Popen(
        [
            chrome_bin,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--window-size=1440,1080",
            "--lang=en-US",
            "--user-agent=Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            f"--remote-debugging-port={port}",
            f"--user-data-dir={profile_dir}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    for _ in range(50):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json", timeout=2) as r:
                tabs = json.loads(r.read())
                for t in tabs:
                    if t.get("type") == "page":
                        return proc, t["webSocketDebuggerUrl"], profile_dir
        except Exception:
            time.sleep(0.3)
    proc.kill()
    shutil.rmtree(profile_dir, ignore_errors=True)
    raise RuntimeError("Headless Chrome failed to start")


# ---------------------------------------------------------------------------
# Perceptual Hashing & Deduplication Helpers
# ---------------------------------------------------------------------------
def compute_dhash(img_path: str, hash_size: int = 8) -> str:
    """Compute a 64-bit difference hash (16 hex chars) robust to JPEG recompression & resizing."""
    im = Image.open(img_path).convert("L").resize((hash_size + 1, hash_size), Image.Resampling.LANCZOS)
    arr = np.asarray(im, dtype=np.int16)
    diff = arr[:, 1:] > arr[:, :-1]
    bits = 0
    for b in diff.flatten():
        bits = (bits << 1) | int(b)
    return f"{bits:016x}"


def hamming_distance_hex(h1: str, h2: str) -> int:
    return bin(int(h1, 16) ^ int(h2, 16)).count("1")


def compute_md5(path: str) -> str:
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def load_state() -> Dict:
    if os.path.exists(STATE_PATH):
        with open(STATE_PATH) as f:
            return json.load(f)
    return {
        "seen_fbids": [],
        "seen_post_ids": [],
        "seen_md5s": [],
        "seen_dhashes": [],
        "last_run_utc": None,
        "synced_count": 0,
    }


def save_state(state: Dict):
    state["last_run_utc"] = datetime.now(timezone.utc).isoformat()
    with open(STATE_PATH, "w") as f:
        json.dump(state, f, indent=2)


def is_duplicate_image(img_path: str, state: Dict, dhash_threshold: int = 8) -> Tuple[bool, str, str]:
    md5 = compute_md5(img_path)
    dh = compute_dhash(img_path)
    if md5 in state["seen_md5s"]:
        return True, md5, dh
    for existing_dh in state["seen_dhashes"]:
        if hamming_distance_hex(dh, existing_dh) <= dhash_threshold:
            return True, md5, dh
    return False, md5, dh


def seed_existing_state(known_fbids: Optional[List[str]] = None) -> Dict:
    """Pre-seed state.json with hashes of all existing public/images/ photos so nothing already live is duplicated."""
    state = load_state()
    for p in sorted(glob.glob(os.path.join(PUBLIC_IMAGES_DIR, "*.jpg")) + glob.glob(os.path.join(PUBLIC_IMAGES_DIR, "*.jpeg"))):
        bn = os.path.basename(p)
        if bn.startswith("serenity-"):
            continue
        md5 = compute_md5(p)
        dh = compute_dhash(p)
        if md5 not in state["seen_md5s"]:
            state["seen_md5s"].append(md5)
        if dh not in state["seen_dhashes"]:
            state["seen_dhashes"].append(dh)

    for fid in known_fbids or []:
        if fid and fid not in state["seen_fbids"]:
            state["seen_fbids"].append(fid)

    save_state(state)
    print(f"Seeded state.json: {len(state['seen_fbids'])} fbids, {len(state['seen_dhashes'])} image dHashes")
    return state


# ---------------------------------------------------------------------------
# Facebook Scraper Helpers
# ---------------------------------------------------------------------------
def _inject_optional_cookies(cdp: SimpleCDP):
    raw = os.environ.get("FB_COOKIES_JSON", "").strip()
    if not raw:
        return
    try:
        cookies = json.loads(raw)
        if isinstance(cookies, list):
            cdp.call("Network.enable")
            for c in cookies:
                if "name" in c and "value" in c:
                    cdp.call(
                        "Network.setCookie",
                        {
                            "name": c["name"],
                            "value": c["value"],
                            "domain": c.get("domain", ".facebook.com"),
                            "path": c.get("path", "/"),
                            "secure": bool(c.get("secure", True)),
                        },
                    )
            print(f"Injected {len(cookies)} FB session cookies from FB_COOKIES_JSON")
    except Exception as e:
        print(f"Warning: could not parse FB_COOKIES_JSON ({e}); continuing anonymously")


def _dismiss_fb_login_modal(cdp: SimpleCDP):
    cdp.eval_js(
        """(() => {
            const btns = Array.from(document.querySelectorAll('[aria-label="Close"], [role="button"]'));
            for (const b of btns) {
                const dlg = b.closest('[role="dialog"]');
                if (dlg && (dlg.innerText || '').match(/log in|see more on facebook/i)) {
                    try { b.click(); } catch(e) {}
                }
            }
        })()"""
    )


def _extract_fbid_and_set(url: str) -> Tuple[Optional[str], Optional[str]]:
    qs = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
    fbid = qs.get("fbid", [None])[0]
    set_id = qs.get("set", [None])[0]
    if not fbid:
        m = re.search(r"/photos/(?:[^/]+/)?(\d+)", url)
        if m:
            fbid = m.group(1)
    # Normalize post/album key from `set=pcb.123456`
    post_key = None
    if set_id:
        m_pcb = re.search(r"pcb\.(\d+)", set_id)
        if m_pcb:
            post_key = f"pcb_{m_pcb.group(1)}"
    return fbid, post_key


def scrape_latest_fb_photos(max_scan: int = 16) -> List[Dict]:
    """
    Scrape the newest photo uploads from https://www.facebook.com/people/FENCE-GD/61597227593786/?sk=photos
    and group them by post album (`pcb.<post_id>`).
    Returns list of post dicts: { "post_id": str, "caption": str, "photos": [{"fbid", "url", "img_src", "w", "h"}] }
    """
    proc, ws_url, profile_dir = start_headless_chrome(port=9235)
    try:
        cdp = SimpleCDP(ws_url)
        cdp.call("Page.enable")
        _inject_optional_cookies(cdp)

        print(f"Opening {FB_PHOTOS_URL} ...", flush=True)
        cdp.call("Page.navigate", {"url": FB_PHOTOS_URL})
        time.sleep(6.0)

        for _ in range(3):
            _dismiss_fb_login_modal(cdp)
            cdp.eval_js("window.scrollBy(0, 700)")
            time.sleep(1.0)

        raw_links = cdp.eval_js(
            """(() => {
                const links = Array.from(document.querySelectorAll('a[href*="/photo"], a[href*="fbid="]'))
                    .map(a => a.href)
                    .filter(h => h && h.includes('facebook.com'));
                return Array.from(new Set(links));
            })()"""
        ) or []

        print(f"Discovered {len(raw_links)} photo links on FB Photos tab", flush=True)
        if not raw_links:
            # Fallback to main page feed if ?sk=photos was gated
            print(f"Trying main page feed {FB_PAGE_URL} ...", flush=True)
            cdp.call("Page.navigate", {"url": FB_PAGE_URL})
            time.sleep(6.0)
            _dismiss_fb_login_modal(cdp)
            raw_links = cdp.eval_js(
                """(() => {
                    const links = Array.from(document.querySelectorAll('a[href*="/photo"], a[href*="fbid="]'))
                        .map(a => a.href)
                        .filter(h => h && h.includes('facebook.com'));
                    return Array.from(new Set(links));
                })()"""
            ) or []
            print(f"Main feed fallback found {len(raw_links)} photo links", flush=True)

        state = load_state()
        seen_fbids = set(state.get("seen_fbids", []))

        grouped: Dict[str, Dict] = {}
        scanned = 0
        for href in raw_links:
            if scanned >= max_scan:
                break
            fbid, post_key = _extract_fbid_and_set(href)
            if not fbid:
                continue
            if fbid in seen_fbids:
                continue

            scanned += 1
            print(f"  Inspecting unseen photo fbid={fbid} (post={post_key or 'single'})...", flush=True)
            cdp.call("Page.navigate", {"url": href})
            time.sleep(2.8)
            _dismiss_fb_login_modal(cdp)
            # Expand "See more" in caption if truncated
            cdp.eval_js(
                """(() => {
                    const btns = Array.from(document.querySelectorAll('[role="button"], div, span'))
                        .filter(el => el.childElementCount === 0 && (el.innerText || '').trim() === 'See more');
                    btns.forEach(b => { try { b.click(); } catch(e) {} });
                })()"""
            )
            time.sleep(0.4)

            info = cdp.eval_js(
                """(() => {
                    const imgs = Array.from(document.querySelectorAll('img'))
                        .filter(i => i.src && i.src.includes('fbcdn.net') && i.naturalWidth >= 400 && i.naturalHeight >= 400)
                        .sort((a, b) => (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight));
                    const best = imgs[0] ? {src: imgs[0].src, w: imgs[0].naturalWidth, h: imgs[0].naturalHeight, alt: imgs[0].alt || ''} : null;

                    // Extract post caption text cleanly (ignoring login sidebar chrome)
                    const blocks = Array.from(document.querySelectorAll('[data-ad-preview="message"], [dir="auto"]'))
                        .map(el => (el.innerText || '').trim())
                        .filter(t => t.length >= 12 && !t.match(/^(Log In|Create new account|Forgot password|FENCE GD|See more|Like|Comment|Share)/i));
                    const uniqueBlocks = Array.from(new Set(blocks));
                    const caption = uniqueBlocks.slice(0, 6).join('\\n').slice(0, 1500);
                    return {best, caption};
                })()"""
            ) or {}

            best = info.get("best")
            if not best or not best.get("src"):
                continue

            # Skip small profile avatars or square cover banners (< 500px tall or extreme landscape)
            if best["h"] < 500 or best["w"] > best["h"] * 1.6:
                continue

            group_id = post_key or f"fbid_{fbid}"
            if group_id not in grouped:
                grouped[group_id] = {
                    "post_id": group_id,
                    "caption": info.get("caption") or best.get("alt") or "",
                    "photos": [],
                }
            elif len(info.get("caption", "")) > len(grouped[group_id]["caption"]):
                grouped[group_id]["caption"] = info["caption"]

            grouped[group_id]["photos"].append(
                {
                    "fbid": fbid,
                    "url": href,
                    "img_src": best["src"],
                    "w": best["w"],
                    "h": best["h"],
                }
            )

        cdp.close()
        return list(grouped.values())
    finally:
        proc.kill()
        shutil.rmtree(profile_dir, ignore_errors=True)


def _download_image(url: str, dst_path: str):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Referer": "https://www.facebook.com/",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as r:
        with open(dst_path, "wb") as f:
            f.write(r.read())


def sync_latest_products(dry_run: bool = False, max_new: int = 5, max_scan: int = 16) -> int:
    state = load_state()
    posts = scrape_latest_fb_photos(max_scan=max_scan)
    print(f"Candidate unseen Facebook post groups found: {len(posts)}", flush=True)

    with open(SYNCED_JSON_PATH) as f:
        synced_products: List[Dict] = json.load(f)

    existing_ids = {p["id"] for p in synced_products}
    added_count = 0
    tmp_dir = tempfile.mkdtemp(prefix="serenity_fb_dl_")

    try:
        for post in posts:
            if added_count >= max_new:
                break
            post_id = post["post_id"]
            if post_id in state["seen_post_ids"]:
                continue

            caption = post.get("caption", "")
            downloaded_unique: List[Tuple[Dict, str, str, str]] = []  # (photo, raw_path, md5, dhash)

            for idx, ph in enumerate(post["photos"][:4]):
                raw_path = os.path.join(tmp_dir, f"{post_id}_{idx}_raw.jpg")
                try:
                    _download_image(ph["img_src"], raw_path)
                except Exception as e:
                    print(f"  Download failed for fbid={ph['fbid']}: {e}")
                    continue

                is_dup, md5, dh = is_duplicate_image(raw_path, state)
                if is_dup:
                    print(f"  Skipping duplicate image fbid={ph['fbid']} (matches existing site photo)")
                    if not dry_run and ph["fbid"] not in state["seen_fbids"]:
                        state["seen_fbids"].append(ph["fbid"])
                    continue

                downloaded_unique.append((ph, raw_path, md5, dh))

            if not downloaded_unique:
                if not dry_run and post_id not in state["seen_post_ids"]:
                    state["seen_post_ids"].append(post_id)
                continue

            # Rebrand each unique photo and collect combined OCR text
            rebranded_web_paths: List[str] = []
            rebranded_disk_paths: List[str] = []
            combined_ocr_parts: List[str] = []

            short_tag = re.sub(r"[^a-zA-Z0-9]", "", post_id)[-8:].lower()
            for idx, (ph, raw_path, md5, dh) in enumerate(downloaded_unique):
                out_filename = f"fb-{short_tag}-{idx + 1}.jpg"
                out_disk = os.path.join(tmp_dir if dry_run else PUBLIC_IMAGES_DIR, out_filename)
                res = rebrand_image_if_needed(raw_path, out_disk)
                combined_ocr_parts.append(res.get("ocr_text", ""))
                rebranded_web_paths.append(f"/images/{out_filename}")
                rebranded_disk_paths.append(out_disk)
                print(
                    f"  Processed {out_filename}: rebranded={res['rebranded']} "
                    f"(regions={res['regions_replaced']})"
                )

            combined_ocr = "\n".join(combined_ocr_parts)
            product = build_product_entry(
                post_id=post_id,
                caption=caption,
                ocr_text=combined_ocr,
                image_web_paths=rebranded_web_paths,
                primary_disk_path=rebranded_disk_paths[0],
            )

            print(
                f"  -> Classified product: [{product['maison'].upper()}] "
                f"\"{product['name']}\" ({product['category']} / {product['edit']}) "
                f"with {len(rebranded_web_paths)} photo(s)"
            )

            if dry_run:
                added_count += 1
                continue

            if product["id"] not in existing_ids:
                synced_products.insert(0, product)
                existing_ids.add(product["id"])
                added_count += 1

            # Record all hashes (raw + rebranded) and FB IDs to prevent future duplicates
            if post_id not in state["seen_post_ids"]:
                state["seen_post_ids"].append(post_id)
            for (ph, _, md5, dh), out_disk in zip(downloaded_unique, rebranded_disk_paths):
                if ph["fbid"] not in state["seen_fbids"]:
                    state["seen_fbids"].append(ph["fbid"])
                if md5 not in state["seen_md5s"]:
                    state["seen_md5s"].append(md5)
                if dh not in state["seen_dhashes"]:
                    state["seen_dhashes"].append(dh)
                out_dh = compute_dhash(out_disk)
                if out_dh not in state["seen_dhashes"]:
                    state["seen_dhashes"].append(out_dh)

        if not dry_run:
            state["synced_count"] = len(synced_products)
            save_state(state)
            if added_count > 0:
                with open(SYNCED_JSON_PATH, "w") as f:
                    json.dump(synced_products, f, indent=2)
                print(f"Successfully added {added_count} new product(s) to synced-products.json")
            else:
                print("No brand-new products found today — catalog is already up to date.")
        else:
            print(f"[DRY RUN] Would add {added_count} new product(s).")

        return added_count
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser(description="Daily Serenity Collective Facebook Product Sync Bot")
    parser.add_argument("--seed-existing", action="store_true", help="Seed state.json from current public/images/ and current FB photo IDs")
    parser.add_argument("--dry-run", action="store_true", help="Scrape, rebrand in temp dir, and classify without writing to repo")
    parser.add_argument("--max-new", type=int, default=5, help="Max new products to add per run (default: 5)")
    parser.add_argument("--max-scan", type=int, default=16, help="Max recent FB photos to inspect per run (default: 16)")
    args = parser.parse_args()

    if args.seed_existing:
        # Also harvest currently published FB photo IDs so existing FB backlog is marked seen
        proc, ws_url, profile_dir = start_headless_chrome(port=9236)
        fbids: List[str] = []
        try:
            cdp = SimpleCDP(ws_url)
            cdp.call("Page.enable")
            _inject_optional_cookies(cdp)
            cdp.call("Page.navigate", {"url": FB_PHOTOS_URL})
            time.sleep(6.0)
            for _ in range(6):
                _dismiss_fb_login_modal(cdp)
                cdp.eval_js("window.scrollBy(0, 900)")
                time.sleep(0.8)
            links = cdp.eval_js(
                """(() => Array.from(new Set(
                    Array.from(document.querySelectorAll('a[href*="/photo"], a[href*="fbid="]')).map(a => a.href)
                )))()"""
            ) or []
            for h in links:
                fid, _ = _extract_fbid_and_set(h)
                if fid:
                    fbids.append(fid)
            cdp.close()
        finally:
            proc.kill()
            shutil.rmtree(profile_dir, ignore_errors=True)
        seed_existing_state(fbids)
        return

    sync_latest_products(dry_run=args.dry_run, max_new=args.max_new, max_scan=args.max_scan)


if __name__ == "__main__":
    main()
