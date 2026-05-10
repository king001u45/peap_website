from django.contrib import admin
from .models import ExchangeRate


@admin.register(ExchangeRate)
class ExchangeRateAdmin(admin.ModelAdmin):
    list_display = ['ugx_per_usd', 'source', 'fetched_at']
    readonly_fields = ['fetched_at', 'created_at', 'updated_at']
