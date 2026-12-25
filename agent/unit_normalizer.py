"""Unit normalization & edible-yield price calculator for Sri Lankan retail foods."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "modules" / "nutro" / "data"


def parse_pack_gross_grams(
    pack_label: str,
    food_item: dict[str, Any],
    unit_weights_g: dict[str, float],
) -> float:
    """Parse supermarket pack string into gross grams using regex + unit_weights_g lookup."""
    text = (pack_label or "").strip().lower()

    # Special case: explicit derived coconut milk extraction yield (1 nut -> 400ml)
    if food_item.get("id") == "pol_kiri_fresh":
        return float(unit_weights_g.get("coconut_nut_milk_ml", 400.0))

    # Special case: tablet / supplement unit
    if food_item.get("is_supplement"):
        m_tabs = re.search(r"(\d+)\s*(?:tab|tablet|cap|capsule|pill)", text)
        if m_tabs:
            return float(int(m_tabs.group(1)))
        return float(food_item.get("purchase_unit_gross_g", 1.0))

    # Multi-pack eggs (e.g., "10 eggs", "6 pack eggs", "12s")
    if food_item.get("id") == "egg_chicken":
        m_eggs = re.search(r"(\d+)\s*(?:eggs?|pcs?|s\b|pack)", text)
        if m_eggs:
            count = int(m_eggs.group(1))
            if 1 <= count <= 60:
                return count * float(unit_weights_g.get("egg_piece", 57.0))
        return float(unit_weights_g.get("egg_piece", 57.0))

    # Standard mass/volume units: kg, g, ml, l
    m_kg = re.search(r"(\d+(?:\.\d+)?)\s*kg\b", text)
    if m_kg:
        return float(m_kg.group(1)) * 1000.0

    m_g = re.search(r"(\d+(?:\.\d+)?)\s*(?:g|gm|gms|grams?)\b", text)
    if m_g:
        return float(m_g.group(1))

    m_l = re.search(r"(\d+(?:\.\d+)?)\s*(?:l|ltr|litre|liter)s?\b", text)
    if m_l:
        liters = float(m_l.group(1))
        # Oils are ~0.92 g/ml; dairy/liquid ~1.03 g/ml
        density = 920.0 if "oil" in food_item.get("id", "") else 1000.0
        if "milk" in food_item.get("id", ""):
            density = 1030.0
        return liters * density

    m_ml = re.search(r"(\d+(?:\.\d+)?)\s*ml\b", text)
    if m_ml:
        return float(m_ml.group(1))

    # Piece / bunch / nut variable produce fallback via explicit unit_weights_g
    food_id = food_item.get("id", "")
    if "bunch" in text or "bdl" in text or "bundle" in text:
        bunch_key = f"{food_id.split('_')[0]}_bunch"
        if bunch_key in unit_weights_g:
            return float(unit_weights_g[bunch_key])
        return float(food_item.get("purchase_unit_gross_g", 100.0))

    if "nut" in text or "coconut" in food_id:
        return float(unit_weights_g.get("coconut_nut_kernel", 350.0))

    if "lime" in food_id and ("pc" in text or "each" in text or "1 " in text):
        return float(unit_weights_g.get("lime_piece", 35.0))

    # Fallback to canonical purchase unit gross grams from foods_lk.json
    return float(food_item.get("purchase_unit_gross_g", 1000.0))


def compute_lkr_per_100g_edible(
    raw_price_lkr: float,
    pack_label: str,
    food_item: dict[str, Any],
    unit_weights_g: dict[str, float],
) -> float:
    """Convert raw shelf price into LKR per 100g edible portion."""
    if raw_price_lkr <= 0:
        raise ValueError(f"Invalid price {raw_price_lkr} for {food_item.get('id')}")

    # If the pack label matches canonical food purchase label, use exact canonical edible g
    if pack_label.strip().lower() == str(food_item.get("purchase_unit_label", "")).strip().lower():
        edible_g = float(food_item["purchase_unit_edible_g"])
    else:
        gross_g = parse_pack_gross_grams(pack_label, food_item, unit_weights_g)
        edible_ratio = float(food_item.get("edible_portion_ratio", 1.0))
        edible_g = gross_g * edible_ratio

    if edible_g <= 0:
        raise ValueError(f"Computed non-positive edible_g for {food_item.get('id')}")

    return round(raw_price_lkr / (edible_g / 100.0), 2)


def build_seed_prices_latest(
    foods_path: Path = DATA_DIR / "foods_lk.json",
    seed_path: Path = DATA_DIR / "prices_seed.json",
    output_path: Path = DATA_DIR / "prices_latest.json",
) -> dict[str, Any]:
    """Generate a valid baseline prices_latest.json from foods_lk.json and prices_seed.json."""
    foods_doc = json.loads(foods_path.read_text(encoding="utf-8"))
    seed_doc = json.loads(seed_path.read_text(encoding="utf-8"))

    unit_weights_g: dict[str, float] = seed_doc.get("unit_weights_g", {})
    seed_items: dict[str, Any] = seed_doc["items"]
    verified_at: str = seed_doc["verified_at"]

    out_items: dict[str, Any] = {}
    for food in foods_doc["foods"]:
        fid = food["id"]
        if fid not in seed_items:
            raise KeyError(f"Missing seed price for food_id={fid}")

        s = seed_items[fid]
        pack_label = s["pack_label"]
        seed_price = float(s["seed_price_lkr"])
        seed_per_100g = compute_lkr_per_100g_edible(
            seed_price, pack_label, food, unit_weights_g
        )

        quotes: dict[str, Any] = {}
        best_val = seed_per_100g
        best_src = "seed"

        for retailer in ("cargills", "keells", "arpico"):
            r_key = f"{retailer}_lkr"
            if r_key in s and s[r_key] is not None:
                r_price = float(s[r_key])
                r_per_100g = compute_lkr_per_100g_edible(
                    r_price, pack_label, food, unit_weights_g
                )
                quotes[retailer] = {
                    "raw_price_lkr": r_price,
                    "pack_label": pack_label,
                    "lkr_per_100g_edible": r_per_100g,
                    "status": "seed_fallback",
                    "last_verified_at": verified_at,
                }
                if r_per_100g <= best_val:
                    best_val = r_per_100g
                    best_src = retailer

        out_items[fid] = {
            "food_id": fid,
            "quotes": quotes,
            "seed": {
                "raw_price_lkr": seed_price,
                "pack_label": pack_label,
                "lkr_per_100g_edible": seed_per_100g,
                "status": "seed_fallback",
                "last_verified_at": verified_at,
            },
            "best_lkr_per_100g_edible": best_val,
            "best_source": best_src,
        }

    payload: dict[str, Any] = {
        "schema_version": "2.0",
        "generated_at": verified_at,
        "location": seed_doc.get("location", "Colombo, Sri Lanka"),
        "currency": "LKR",
        "retailer_run_status": {
            "cargills": {
                "status": "seed_only",
                "last_attempt_at": verified_at,
                "live_items": 0,
                "note": "Curated CBSL/HARTI Colombo retail baseline active until scheduled GitHub Actions scrape runs.",
            },
            "keells": {
                "status": "seed_only",
                "last_attempt_at": verified_at,
                "live_items": 0,
                "note": "Curated CBSL/HARTI Colombo retail baseline active until scheduled GitHub Actions scrape runs.",
            },
            "arpico": {
                "status": "seed_only",
                "last_attempt_at": verified_at,
                "live_items": 0,
                "note": "Curated CBSL/HARTI Colombo retail baseline active until scheduled GitHub Actions scrape runs.",
            },
        },
        "items": out_items,
    }

    output_path.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    return payload


if __name__ == "__main__":
    result = build_seed_prices_latest()
    print(f"Generated data/prices_latest.json for {len(result['items'])} foods.")
