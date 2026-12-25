"""Unit tests for Sri Lankan price unit normalization and WAF/cache fallback merging."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

AGENT_DIR = Path(__file__).resolve().parent
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))

from price_agent import merge_quotes_into_dataset
from retailers.base import RetailerBlockedError, ScrapedQuote, assert_not_blocked, extract_lkr_price
from unit_normalizer import DATA_DIR, compute_lkr_per_100g_edible


class TestPriceNormalizerAndFallback(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.foods_doc = json.loads((DATA_DIR / "foods_lk.json").read_text(encoding="utf-8"))
        cls.seed_doc = json.loads((DATA_DIR / "prices_seed.json").read_text(encoding="utf-8"))
        cls.foods_by_id = {f["id"]: f for f in cls.foods_doc["foods"]}
        cls.unit_weights = cls.seed_doc["unit_weights_g"]

    def test_extract_lkr_price(self) -> None:
        self.assertEqual(extract_lkr_price("Rs. 1,050.00"), 1050.0)
        self.assertEqual(extract_lkr_price("LKR 170"), 170.0)
        self.assertIsNone(extract_lkr_price("Out of stock"))

    def test_bunch_and_edible_ratio_normalization(self) -> None:
        gotukola = self.foods_by_id["gotukola_fresh"]
        # Rs. 85 per 100g bunch with 0.85 edible ratio -> 85g edible -> Rs. 100.00 / 100g edible
        val = compute_lkr_per_100g_edible(85.0, "1 bunch", gotukola, self.unit_weights)
        self.assertAlmostEqual(val, 100.0, places=2)

    def test_egg_pack_and_coconut_milk_derivation(self) -> None:
        egg = self.foods_by_id["egg_chicken"]
        # 10 eggs pack at Rs. 440 -> 10 * 57g * 0.88 = 501.6g edible -> Rs. 87.72 / 100g edible
        val = compute_lkr_per_100g_edible(440.0, "10 eggs pack", egg, self.unit_weights)
        self.assertAlmostEqual(val, 87.72, places=1)

    def test_strict_waf_detection(self) -> None:
        with self.assertRaises(RetailerBlockedError):
            assert_not_blocked(403, "Access Denied", "<html></html>", "keells")
        with self.assertRaises(RetailerBlockedError):
            assert_not_blocked(200, "Just a moment...", "<div>cf-turnstile</div>", "keells")

    def test_graceful_fallback_and_derived_pol_kiri_merge(self) -> None:
        live_quotes = {
            "keells": [
                ScrapedQuote(
                    food_id="pol_grated_fresh",
                    retailer="keells",
                    raw_price_lkr=120.0,
                    pack_label="1 nut (~350g kernel)",
                    product_title="Fresh Coconut 1 Nut",
                    product_url="https://www.keellssuper.com/product",
                )
            ],
            "cargills": [],
            "arpico": [],
        }
        statuses = {
            "keells": {"status": "partial", "last_attempt_at": "2026-12-23T02:00:00Z", "live_items": 1},
            "cargills": {"status": "blocked_fallback", "last_attempt_at": "2026-12-23T02:00:00Z", "live_items": 0},
            "arpico": {"status": "blocked_fallback", "last_attempt_at": "2026-12-23T02:00:00Z", "live_items": 0},
        }
        merged = merge_quotes_into_dataset(
            foods_doc=self.foods_doc,
            seed_doc=self.seed_doc,
            existing_latest=None,
            live_quotes_by_retailer=live_quotes,
            retailer_statuses=statuses,
            now_iso="2026-12-23T02:00:00Z",
        )
        # Live coconut update (Rs. 120 / nut) -> grated pol 34.29/100g & derived pol_kiri 30.00/100ml!
        self.assertEqual(merged["items"]["pol_grated_fresh"]["quotes"]["keells"]["status"], "live")
        self.assertAlmostEqual(merged["items"]["pol_grated_fresh"]["quotes"]["keells"]["lkr_per_100g_edible"], 34.29, places=2)
        self.assertEqual(merged["items"]["pol_kiri_fresh"]["quotes"]["keells"]["status"], "live")
        self.assertAlmostEqual(merged["items"]["pol_kiri_fresh"]["quotes"]["keells"]["lkr_per_100g_edible"], 30.0, places=2)
        # Blocked retailer retains seed_fallback gracefully without crashing
        self.assertEqual(merged["items"]["rice_red_kekulu"]["quotes"]["cargills"]["status"], "seed_fallback")

    def test_rejects_flat_price_corrupted_retailer_feed(self) -> None:
        poisoned_fids = [
            "oats_rolled",
            "sprats_dry_haalmasso",
            "curd_buffalo",
            "coconut_oil",
            "mung_beans",
            "kadala_chickpea",
        ]
        live_quotes = {
            "keells": [
                ScrapedQuote(
                    food_id=fid,
                    retailer="keells",
                    raw_price_lkr=202.0,
                    pack_label="25",
                    product_title="25",
                    product_url="https://www.keellssuper.com/product",
                )
                for fid in poisoned_fids
            ],
            "cargills": [],
            "arpico": [],
        }
        statuses = {
            "keells": {"status": "live", "last_attempt_at": "2026-12-24T08:00:00Z", "live_items": 6},
            "cargills": {"status": "blocked_fallback", "last_attempt_at": "2026-12-24T08:00:00Z", "live_items": 0},
            "arpico": {"status": "blocked_fallback", "last_attempt_at": "2026-12-24T08:00:00Z", "live_items": 0},
        }
        merged = merge_quotes_into_dataset(
            foods_doc=self.foods_doc,
            seed_doc=self.seed_doc,
            existing_latest=None,
            live_quotes_by_retailer=live_quotes,
            retailer_statuses=statuses,
            now_iso="2026-12-24T08:00:00Z",
        )
        self.assertEqual(merged["retailer_run_status"]["keells"]["status"], "blocked_fallback")
        self.assertEqual(merged["retailer_run_status"]["keells"]["live_items"], 0)
        for fid in poisoned_fids:
            k_quote = merged["items"][fid]["quotes"]["keells"]
            self.assertEqual(k_quote["status"], "seed_fallback")
            self.assertNotEqual(k_quote["raw_price_lkr"], 202.0)


if __name__ == "__main__":
    unittest.main()
