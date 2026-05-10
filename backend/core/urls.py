from django.urls import path
from .views import CurrencyRateView

urlpatterns = [
    path('currency/', CurrencyRateView.as_view(), name='currency-rate'),
]
