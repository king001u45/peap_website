from django.urls import path
from .views import AIGeminiChatView, CurrencyRateView

urlpatterns = [
    path("currency/", CurrencyRateView.as_view(), name="currency-rate"),
    path("ai/chat/", AIGeminiChatView.as_view(), name="ai-chat"),
]
