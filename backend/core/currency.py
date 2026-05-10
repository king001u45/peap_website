# core/currency.py
"""
Central currency configuration for PEAP Technologies.
Primary currency: Uganda Shillings (UGX)
Secondary currency: US Dollars (USD) — for display only
"""

PRIMARY = {
    'code': 'UGX',
    'name': 'Uganda Shilling',
    'symbol': 'UGX',
    'decimals': 0,          # UGX doesn't use decimal places
}

SECONDARY = {
    'code': 'USD',
    'name': 'US Dollar',
    'symbol': '$',
    'decimals': 2,
}

# Fallback rate used if live fetch hasn't run yet
FALLBACK_RATE_UGX_PER_USD = 3700


def format_ugx(amount):
    """Format a UGX amount e.g. UGX 370,000"""
    if amount is None:
        return '—'
    return f"UGX {int(amount):,}"


def format_usd(amount_ugx, rate_ugx_per_usd):
    """Convert UGX to USD and format e.g. ~$100.00"""
    if amount_ugx is None or not rate_ugx_per_usd:
        return ''
    usd = float(amount_ugx) / float(rate_ugx_per_usd)
    return f"~${usd:,.2f}"


def format_price(amount_ugx, rate_ugx_per_usd=None):
    """
    Full dual-currency format:
    e.g. 'UGX 370,000 (~$100.00)'
    Falls back to UGX only if no rate provided.
    """
    if amount_ugx is None:
        return '—'
    ugx_str = format_ugx(amount_ugx)
    if rate_ugx_per_usd:
        usd_str = format_usd(amount_ugx, rate_ugx_per_usd)
        return f"{ugx_str} ({usd_str})"
    return ugx_str
