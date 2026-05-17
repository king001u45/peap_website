import pytest

from core.currency import (
    FALLBACK_RATE_UGX_PER_USD,
    format_price,
    format_ugx,
    format_usd,
)

pytestmark = pytest.mark.django_db


class TestCurrencyFormatting:
    def test_format_ugx(self):
        assert format_ugx(370000) == "UGX 370,000"

    def test_format_ugx_none(self):
        assert format_ugx(None) == "—"

    def test_format_usd(self):
        assert format_usd(370000, 3700) == "~$100.00"

    def test_format_usd_missing_rate(self):
        assert format_usd(370000, None) == ""

    def test_format_price_dual(self):
        result = format_price(370000, 3700)
        assert "UGX 370,000" in result
        assert "$100.00" in result

    def test_format_price_ugx_only_without_rate(self):
        assert format_price(100000, None) == "UGX 100,000"

    def test_fallback_constant(self):
        assert FALLBACK_RATE_UGX_PER_USD == 3700
