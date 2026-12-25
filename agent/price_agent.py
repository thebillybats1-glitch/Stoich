"""Decoupled Colombo supermarket price-checking agent with graceful WAF/cache fallback.

Usage:
  python agent/price_agent.py                # Scrape Cargills, Keells, Arpico with cache/seed fallback
  python agent/price_agent.py --seed-only    # Rebuild prices_latest.json from curated CBSL/HARTI seed
  python agent/price_agent.py --dry-run      # Run without writing data/prices_latest.json
"""

from __future__ import annotations

import argparse
import asyncio
from collections import Counter
import json
import logging
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# Allow invoking as `python agent/price_agent.py` from repo root
AGENT_DIR = Path(__file__).resolve().parent
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))

from retailers.arpico import ArpicoScraper
from retailers.base import BaseRetailerScraper, RetailerBlockedError, ScrapedQuote
from retailers.cargills import CargillsScraper
from retailers.keells import KeellsScraper
from unit_normalizer import (
    DATA_DIR,
    build_seed_prices_latest,
    compute_lkr_per_100g_edible,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("price_agent")

SCRAPER_REGISTRY: dict[str, type[BaseRetailerScraper]] = {
    "cargills": CargillsScraper,
    "keells": KeellsScraper,
    "arpico": ArpicoScraper,
}

INVALID_PACK_LABELS = frozenset(
    {"add", "buy", "cart", "add to cart", "out of stock", "view", "new", "sale", "offer"}
)
MIN_SEED_PRICE_RATIO = 0.40
MAX_SEED_PRICE_RATIO = 3.00


def is_valid_pack_label(pack_label: str | None) -> bool:
    """Reject corrupted DOM fragments like bare numbers ('25') or CTA button text ('Add')."""
    text = (pack_label or "").strip()
    if len(text) < 2:
        return False
    lower = text.lower()
    if lower in INVALID_PACK_LABELS:
        return False
    if re.fullmatch(r"[\d.,%\s-]+", text):
        return False
    # Must contain at least two alphabetic characters to be a product title or unit label
    if len(re.findall(r"[a-zA-Z]", text)) < 2:
        return False
    return True


def detect_flat_price_corruption(
    quotes: list[ScrapedQuote],
    seed_items: dict[str, Any],
) -> tuple[bool, str | None]:
    """Detect systemic scraper feed corruption where unrelated packs collapse to one flat price."""
    if len(quotes) < 5:
        return False, None

    price_counts = Counter(round(q.raw_price_lkr, 2) for q in quotes)
    mode_price, mode_count = price_counts.most_common(1)[0]
    distinct_packs_at_mode = {
        seed_items.get(q.food_id, {}).get("pack_label", q.food_id)
        for q in quotes
        if round(q.raw_price_lkr, 2) == mode_price
    }
    ratio = mode_count / len(quotes)
    if (ratio >= 0.40 and len(distinct_packs_at_mode) >= 3) or len(distinct_packs_at_mode) >= 5:
        return (
            True,
            f"Rejected corrupted flat-price feed: {mode_count}/{len(quotes)} items returned Rs. {mode_price:.2f} across {len(distinct_packs_at_mode)} unrelated pack sizes.",
        )
    return False, None


def sanitize_retailer_quotes(
    retailer: str,
    quotes: list[ScrapedQuote],
    seed_items: dict[str, Any],
) -> tuple[list[ScrapedQuote], str | None]:
    """Filter malformed quotes and drop an entire retailer feed if flat-price corruption is detected."""
    is_corrupt, reason = detect_flat_price_corruption(quotes, seed_items)
    if is_corrupt:
        logger.warning("%s %s", retailer, reason)
        return [], reason

    cleaned = [q for q in quotes if is_valid_pack_label(q.pack_label)]
    if len(cleaned) != len(quotes):
        logger.warning(
            "%s dropped %d quote(s) with malformed pack labels.",
            retailer,
            len(quotes) - len(cleaned),
        )
    return cleaned, None


def merge_quotes_into_dataset(
    foods_doc: dict[str, Any],
    seed_doc: dict[str, Any],
    existing_latest: dict[str, Any] | None,
    live_quotes_by_retailer: dict[str, list[ScrapedQuote]],
    retailer_statuses: dict[str, dict[str, Any]],
    now_iso: str,
) -> dict[str, Any]:
    """Merge live scraped quotes with last-known-good cached quotes and CBSL/HARTI seed baseline."""
    unit_weights_g: dict[str, float] = seed_doc.get("unit_weights_g", {})
    seed_items: dict[str, Any] = seed_doc["items"]
    existing_items: dict[str, Any] = (existing_latest or {}).get("items", {})
    foods_by_id = {f["id"]: f for f in foods_doc["foods"]}

    # Index sanitized live quotes: (retailer, food_id) -> ScrapedQuote
    live_map: dict[tuple[str, str], ScrapedQuote] = {}
    sanitized_statuses: dict[str, dict[str, Any]] = {
        r: dict(st) for r, st in retailer_statuses.items()
    }
    for retailer, quotes in live_quotes_by_retailer.items():
        clean_quotes, rejection_reason = sanitize_retailer_quotes(retailer, quotes, seed_items)
        if rejection_reason:
            sanitized_statuses[retailer] = {
                **sanitized_statuses.get(retailer, {}),
                "status": "blocked_fallback",
                "last_attempt_at": now_iso,
                "live_items": 0,
                "note": rejection_reason,
            }
        for q in clean_quotes:
            live_map[(retailer, q.food_id)] = q

    # Also validate cached quotes per retailer so historical corruption cannot persist
    corrupted_cached_retailers: set[str] = set()
    for retailer in ("cargills", "keells", "arpico"):
        cached_non_seed: list[ScrapedQuote] = []
        for fid, entry in existing_items.items():
            q = (entry.get("quotes") or {}).get(retailer)
            if q and q.get("status") in ("live", "cached"):
                cached_non_seed.append(
                    ScrapedQuote(
                        food_id=fid,
                        retailer=retailer,
                        raw_price_lkr=float(q.get("raw_price_lkr", 0)),
                        pack_label=str(q.get("pack_label", "")),
                        product_title=str(q.get("pack_label", "")),
                        product_url=str(q.get("product_url", "")),
                    )
                )
        is_cached_corrupt, _ = detect_flat_price_corruption(cached_non_seed, seed_items)
        if is_cached_corrupt:
            corrupted_cached_retailers.add(retailer)

    out_items: dict[str, Any] = {}

    for food in foods_doc["foods"]:
        fid = food["id"]
        s = seed_items[fid]
        pack_label = s["pack_label"]
        seed_price = float(s["seed_price_lkr"])
        seed_per_100g = compute_lkr_per_100g_edible(
            seed_price, pack_label, food, unit_weights_g
        )

        prev_entry = existing_items.get(fid, {})
        prev_quotes = prev_entry.get("quotes", {})

        quotes_out: dict[str, Any] = {}
        best_val = seed_per_100g
        best_src = "seed"

        for retailer in ("cargills", "keells", "arpico"):
            live_q = live_map.get((retailer, fid))
            if live_q is not None:
                try:
                    per_100g = compute_lkr_per_100g_edible(
                        live_q.raw_price_lkr, live_q.pack_label, food, unit_weights_g
                    )
                    # Sanity bounds against extreme scraper mis-parses
                    if (
                        is_valid_pack_label(live_q.pack_label)
                        and MIN_SEED_PRICE_RATIO * seed_per_100g
                        <= per_100g
                        <= MAX_SEED_PRICE_RATIO * seed_per_100g
                    ):
                        quotes_out[retailer] = {
                            "raw_price_lkr": round(live_q.raw_price_lkr, 2),
                            "pack_label": live_q.pack_label,
                            "lkr_per_100g_edible": per_100g,
                            "status": "live",
                            "last_verified_at": now_iso,
                            "product_url": live_q.product_url,
                        }
                except ValueError:
                    logger.warning("Skipping out-of-range parse for %s @ %s", fid, retailer)

            # Graceful fallback 1: retain last-known-good cached quote if previously verified & sane
            if (
                retailer not in quotes_out
                and retailer not in corrupted_cached_retailers
                and retailer in prev_quotes
            ):
                cached = dict(prev_quotes[retailer])
                cached_per_100g = float(cached.get("lkr_per_100g_edible", 0))
                if (
                    cached.get("status") == "seed_fallback"
                    or (
                        is_valid_pack_label(cached.get("pack_label"))
                        and MIN_SEED_PRICE_RATIO * seed_per_100g
                        <= cached_per_100g
                        <= MAX_SEED_PRICE_RATIO * seed_per_100g
                    )
                ):
                    if cached.get("status") == "live":
                        cached["status"] = "cached"
                    quotes_out[retailer] = cached

            # Graceful fallback 2: curated CBSL/HARTI seed baseline
            if retailer not in quotes_out:
                r_key = f"{retailer}_lkr"
                if r_key in s and s[r_key] is not None:
                    r_price = float(s[r_key])
                    r_per_100g = compute_lkr_per_100g_edible(
                        r_price, pack_label, food, unit_weights_g
                    )
                    quotes_out[retailer] = {
                        "raw_price_lkr": r_price,
                        "pack_label": pack_label,
                        "lkr_per_100g_edible": r_per_100g,
                        "status": "seed_fallback",
                        "last_verified_at": seed_doc["verified_at"],
                    }

            if retailer in quotes_out:
                cand = quotes_out[retailer]["lkr_per_100g_edible"]
                if cand <= best_val:
                    best_val = cand
                    best_src = retailer

        out_items[fid] = {
            "food_id": fid,
            "quotes": quotes_out,
            "seed": {
                "raw_price_lkr": seed_price,
                "pack_label": pack_label,
                "lkr_per_100g_edible": seed_per_100g,
                "status": "seed_fallback",
                "last_verified_at": seed_doc["verified_at"],
            },
            "best_lkr_per_100g_edible": best_val,
            "best_source": best_src,
        }

    # Re-derive pol_kiri_fresh from fresh coconut (pol_grated_fresh) so milk reflects live coconut nut prices
    if "pol_grated_fresh" in out_items and "pol_kiri_fresh" in out_items:
        coconut_entry = out_items["pol_grated_fresh"]
        milk_food = foods_by_id["pol_kiri_fresh"]
        milk_entry = out_items["pol_kiri_fresh"]
        best_milk = milk_entry["seed"]["lkr_per_100g_edible"]
        best_milk_src = "seed"
        for retailer, c_quote in coconut_entry["quotes"].items():
            derived_per_100g = compute_lkr_per_100g_edible(
                float(c_quote["raw_price_lkr"]),
                milk_food["purchase_unit_label"],
                milk_food,
                unit_weights_g,
            )
            milk_entry["quotes"][retailer] = {
                "raw_price_lkr": c_quote["raw_price_lkr"],
                "pack_label": milk_food["purchase_unit_label"],
                "lkr_per_100g_edible": derived_per_100g,
                "status": c_quote["status"],
                "last_verified_at": c_quote["last_verified_at"],
            }
            if derived_per_100g <= best_milk:
                best_milk = derived_per_100g
                best_milk_src = retailer
        milk_entry["best_lkr_per_100g_edible"] = best_milk
        milk_entry["best_source"] = best_milk_src

    return {
        "schema_version": "2.0",
        "generated_at": now_iso,
        "location": seed_doc.get("location", "Colombo, Sri Lanka"),
        "currency": "LKR",
        "retailer_run_status": sanitized_statuses,
        "items": out_items,
    }


async def run_live_scrape(
    selected_retailers: list[str],
    seed_doc: dict[str, Any],
    foods_doc: dict[str, Any],
    now_iso: str,
) -> tuple[dict[str, list[ScrapedQuote]], dict[str, dict[str, Any]]]:
    live_quotes: dict[str, list[ScrapedQuote]] = {r: [] for r in selected_retailers}
    statuses: dict[str, dict[str, Any]] = {}

    # Skip derived items (pol_kiri_fresh) and supplements during supermarket search
    items_to_search: list[tuple[str, str, str]] = []
    for food in foods_doc["foods"]:
        fid = food["id"]
        if food.get("derived_from_food_id") or food.get("is_supplement"):
            continue
        s = seed_doc["items"].get(fid, {})
        query = s.get("search_query", food["name"])
        pack = s.get("pack_label", food["purchase_unit_label"])
        items_to_search.append((fid, query, pack))

    try:
        from playwright.async_api import async_playwright
    except ImportError:
        logger.warning("Playwright is not installed; falling back gracefully to cached/seed prices.")
        for r in ("cargills", "keells", "arpico"):
            statuses[r] = {
                "status": "seed_only",
                "last_attempt_at": now_iso,
                "live_items": 0,
                "note": "Playwright unavailable in current environment; retained cached/seed prices.",
            }
        return live_quotes, statuses

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            for r_id in ("cargills", "keells", "arpico"):
                if r_id not in selected_retailers:
                    statuses[r_id] = {
                        "status": "seed_only",
                        "last_attempt_at": now_iso,
                        "live_items": 0,
                        "note": "Retailer skipped via CLI flag.",
                    }
                    continue

                scraper = SCRAPER_REGISTRY[r_id]()
                context = await browser.new_context(
                    locale="en-LK",
                    timezone_id="Asia/Colombo",
                    viewport={"width": 1280, "height": 800},
                )
                page = await context.new_page()
                try:
                    logger.info("Starting Colombo price scrape for %s (%d items)...", r_id, len(items_to_search))
                    found = await scraper.fetch_quotes(page, items_to_search)
                    live_quotes[r_id] = found
                    statuses[r_id] = {
                        "status": "live" if len(found) >= len(items_to_search) * 0.5 else "partial",
                        "last_attempt_at": now_iso,
                        "live_items": len(found),
                        "note": f"Fetched {len(found)}/{len(items_to_search)} Colombo shelf quotes.",
                    }
                    logger.info("%s complete: %d live quotes.", r_id, len(found))
                except RetailerBlockedError as blocked_err:
                    logger.warning("%s blocked/gated: %s", r_id, blocked_err)
                    statuses[r_id] = {
                        "status": "blocked_fallback",
                        "last_attempt_at": now_iso,
                        "live_items": 0,
                        "note": str(blocked_err),
                    }
                except Exception as exc:
                    logger.warning("%s encountered error (%s); preserving cached/seed prices.", r_id, exc)
                    statuses[r_id] = {
                        "status": "blocked_fallback",
                        "last_attempt_at": now_iso,
                        "live_items": 0,
                        "note": f"Transient network/DOM failure ({type(exc).__name__}); preserved fallback.",
                    }
                finally:
                    await context.close()
        finally:
            await browser.close()

    return live_quotes, statuses


def main() -> int:
    parser = argparse.ArgumentParser(description="Sri Lankan Supermarket Price Checking Agent")
    parser.add_argument(
        "--retailers",
        default="cargills,keells,arpico",
        help="Comma-separated retailer IDs (cargills,keells,arpico)",
    )
    parser.add_argument(
        "--seed-only",
        action="store_true",
        help="Regenerate data/prices_latest.json strictly from curated CBSL/HARTI seed",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Execute scrape/merge without overwriting data/prices_latest.json",
    )
    args = parser.parse_args()

    foods_path = DATA_DIR / "foods_lk.json"
    seed_path = DATA_DIR / "prices_seed.json"
    latest_path = DATA_DIR / "prices_latest.json"

    if args.seed_only:
        payload = build_seed_prices_latest(foods_path, seed_path, latest_path)
        logger.info("Rebuilt %s from seed (%d items).", latest_path, len(payload["items"]))
        return 0

    foods_doc = json.loads(foods_path.read_text(encoding="utf-8"))
    seed_doc = json.loads(seed_path.read_text(encoding="utf-8"))
    existing_latest = (
        json.loads(latest_path.read_text(encoding="utf-8"))
        if latest_path.exists()
        else None
    )

    selected = [r.strip().lower() for r in args.retailers.split(",") if r.strip()]
    now_iso = datetime.now(timezone.utc).replace(microsecond=0).isoformat()

    live_quotes, statuses = asyncio.run(
        run_live_scrape(selected, seed_doc, foods_doc, now_iso)
    )
    merged = merge_quotes_into_dataset(
        foods_doc=foods_doc,
        seed_doc=seed_doc,
        existing_latest=existing_latest,
        live_quotes_by_retailer=live_quotes,
        retailer_statuses=statuses,
        now_iso=now_iso,
    )

    if not args.dry_run:
        latest_path.write_text(
            json.dumps(merged, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
            newline="\n",
        )
        logger.info("Wrote %s (%d items).", latest_path, len(merged["items"]))
    else:
        logger.info("Dry-run complete (%d items); file not modified.", len(merged["items"]))

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
