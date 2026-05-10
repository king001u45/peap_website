from django.db import models


class TimeStampedModel(models.Model):
    """Abstract base model with created_at and updated_at fields."""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class ExchangeRate(TimeStampedModel):
    """
    Stores the latest fetched exchange rate.
    Only ever has one active row — updated daily by Django-Q.
    """
    ugx_per_usd = models.DecimalField(max_digits=12, decimal_places=4)
    source = models.CharField(max_length=100, default='frankfurter.app')
    fetched_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Exchange Rate'

    def __str__(self):
        return f"1 USD = {self.ugx_per_usd} UGX (fetched {self.fetched_at.strftime('%Y-%m-%d %H:%M')})"

    @classmethod
    def get_current_rate(cls):
        """Returns the current UGX/USD rate as a float, or the fallback."""
        from core.currency import FALLBACK_RATE_UGX_PER_USD
        try:
            rate = cls.objects.latest('fetched_at')
            return float(rate.ugx_per_usd)
        except cls.DoesNotExist:
            return FALLBACK_RATE_UGX_PER_USD

