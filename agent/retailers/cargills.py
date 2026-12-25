"""Cargills Online (Colombo) Playwright scraper with graceful WAF/session fallback."""

from __future__ import annotations

import logging
from typing import Any
from urllib.parse import quote_plus

from .base import (
    BaseRetailerScraper,
    RetailerBlockedError,
    ScrapedQuote,
    assert_not_blocked,
    extract_lkr_price,
    polite_pause,
)

logger = logging.getLogger(__name__)


class CargillsScraper(BaseRetailerScraper):
    retailer_id = "cargills"
    base_url = "https://cargillsonline.com"

    async def fetch_quotes(
        self,
        page: Any,
        items_to_search: list[tuple[str, str, str]],
    ) -> list[ScrapedQuote]:
        quotes: list[ScrapedQuote] = []

        # Probe homepage once to confirm session access & absence of WAF challenge
        resp = await page.goto(self.base_url, wait_until="domcontentloaded", timeout=25000)
        assert_not_blocked(
            resp.status if resp else None,
            await page.title(),
            await page.content(),
            self.retailer_id,
        )

        for food_id, search_query, fallback_pack in items_to_search:
            try:
                search_url = f"{self.base_url}/ProductSearch?Search={quote_plus(search_query)}"
                r = await page.goto(search_url, wait_until="domcontentloaded", timeout=20000)
                assert_not_blocked(
                    r.status if r else None,
                    await page.title(),
                    await page.content(),
                    self.retailer_id,
                )

                # Wait briefly for product cards to render
                await page.wait_for_timeout(1200)
                card = page.locator(".product-item, .cargills-product-card, [class*='product-card']").first
                if await card.count() == 0:
                    await polite_pause(1.0)
                    continue

                card_text = (await card.inner_text()).strip()
                price = extract_lkr_price(card_text)
                if price is None:
                    continue

                lines = [ln.strip() for ln in card_text.splitlines() if ln.strip()]
                title = lines[0] if lines else search_query
                quotes.append(
                    ScrapedQuote(
                        food_id=food_id,
                        retailer=self.retailer_id,
                        raw_price_lkr=price,
                        pack_label=title or fallback_pack,
                        product_title=title,
                        product_url=search_url,
                    )
                )
            except RetailerBlockedError:
                raise
            except Exception as exc:
                logger.warning("Cargills item %s skipped: %s", food_id, exc)
            await polite_pause(1.2)

        return quotes
