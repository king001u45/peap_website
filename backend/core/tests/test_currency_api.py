import pytest
from core.models import ExchangeRate

pytestmark = pytest.mark.integration


class TestCurrencyRateAPI:
    def test_currency_endpoint_is_public(self, api_client):
        response = api_client.get("/api/currency/")
        assert response.status_code == 200
        assert response.data["primary"]["code"] == "UGX"
        assert response.data["secondary"]["code"] == "USD"
        assert "rate_ugx_per_usd" in response.data

    def test_currency_uses_stored_rate(self, api_client, db):
        ExchangeRate.objects.create(ugx_per_usd=3800.0)
        response = api_client.get("/api/currency/")
        assert response.data["rate_ugx_per_usd"] == 3800.0
