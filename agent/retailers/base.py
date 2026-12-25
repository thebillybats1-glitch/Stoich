"""Base abstractions & strict anti-bot / WAF detection for Colombo supermarket scrapers."""

from __future__ import annotations

import asyncio
import re
from dataclasses import dataclass
from typing import Any


class RetailerBlockedError(RuntimeError):
    """Raised immediately when a retailer presents a WAF, Cloudflare challenge, CAPTCHA, or HTTP 403/429."""


@dataclass
class ScrapedQuote:
    food_id: str
    retailer: str
    raw_price_lkr: float
    pack_label: str
    product_title: str
    product_url: str


BLOCK_SIGNATURES = (
    "attention required! | cloudflare",
    "just a moment...",
    "verify you are human",
    "cf-turnstile",
    "g-recaptcha",
    "hcaptcha",
    "access denied",
    "request blocked",
)


def assert_not_blocked(status_code: int | None, page_title: str, html_snippet: str, retailer: str) -> None:
    """Strictly detect anti-bot / WAF / CAPTCHA responses and abort without attempting any bypass."""
    if status_code in (403, 429, 503):
        raise RetailerBlockedError(f"{retailer} returned HTTP {status_code}; aborting scrape gracefully.")

    combined = f"{page_title}\n{html_snippet[:4000]}".lower()
    for sig in BLOCK_SIGNATURES:
        if sig in combined:
            raise RetailerBlockedError(
                f"{retailer} presented anti-bot/WAF challenge ({sig!r}); respecting gate and falling back to cached/seed prices."
            )


def extract_lkr_price(text: str) -> float | None:
    """Extract numeric LKR price from Sri Lankan retail strings like 'Rs. 1,050.00' or 'LKR 220'."""
    if not text:
        return None
    cleaned = text.replace(",", "")
    m = re.search(r"(?:rs\.?|lkr)\s*(\d+(?:\.\d{1,2})?)", cleaned, re.IGNORECASE)
    if m:
        val = float(m.group(1))
        return val if val > 0 else None
    m_plain = re.search(r"\b(\d+(?:\.\d{1,2})?)\b", cleaned)
    if m_plain:
        val = float(m_plain.group(1))
        return val if val > 0 else None
    return None


async def polite_pause(seconds: float = 1.5) -> None:
    await asyncio.sleep(seconds)


class BaseRetailerScraper:
    retailer_id: str = ""
    base_url: str = ""
    canonical_city: str = "Colombo"

    async def fetch_quotes(
        self,
        page: Any,
        items_to_search: list[tuple[str, str, str]],
    ) -> list[ScrapedQuote]:
        """Return live quotes for (food_id, search_query, fallback_pack_label)."""
        raise NotImplementedError
