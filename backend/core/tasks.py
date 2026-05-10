"""
core/tasks.py
Django-Q scheduled task — fetches the live UGX/USD rate from frankfurter.app
and stores it in the ExchangeRate table.

Schedule this in Django-Q to run once daily.
"""
import requests
from django.utils import timezone


def fetch_exchange_rate():
    """
    Fetches the current USD → UGX rate from frankfurter.app (free, no API key).
    Creates or updates the single ExchangeRate row.
    """
    from core.models import ExchangeRate
    from core.currency import FALLBACK_RATE_UGX_PER_USD

    try:
        response = requests.get(
            'https://api.frankfurter.app/latest',
            params={'from': 'USD', 'to': 'UGX'},
            timeout=10,
        )
        response.raise_for_status()
        data = response.json()
        rate = data['rates']['UGX']

        # Keep only the latest — delete old rows, insert fresh one
        ExchangeRate.objects.all().delete()
        ExchangeRate.objects.create(
            ugx_per_usd=rate,
            source='frankfurter.app',
        )
        print(f"[PEAP] Exchange rate updated: 1 USD = {rate} UGX")
        return rate

    except Exception as e:
        print(f"[PEAP] Failed to fetch exchange rate: {e}. Using fallback.")
        # Ensure there's at least a fallback row if none exists
        if not ExchangeRate.objects.exists():
            ExchangeRate.objects.create(
                ugx_per_usd=FALLBACK_RATE_UGX_PER_USD,
                source='fallback',
            )
        return FALLBACK_RATE_UGX_PER_USD
