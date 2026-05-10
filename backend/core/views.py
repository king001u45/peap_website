from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from core.models import ExchangeRate
from core.currency import PRIMARY, SECONDARY, FALLBACK_RATE_UGX_PER_USD


class CurrencyRateView(APIView):
    """
    Public endpoint — returns the current exchange rate and currency config.
    Frontend fetches this on app load to format all prices correctly.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        rate = ExchangeRate.get_current_rate()

        return Response({
            'primary': PRIMARY,
            'secondary': SECONDARY,
            'rate_ugx_per_usd': rate,
            'display_format': 'both',  # 'both' | 'primary' | 'secondary'
        })
