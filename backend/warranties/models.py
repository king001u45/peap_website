from django.db import models
from django.conf import settings
from core.models import TimeStampedModel


class Warranty(TimeStampedModel):
    class WarrantyType(models.TextChoices):
        POST_REPAIR = 'post_repair', 'Post-Repair Warranty'
        PLAN = 'plan', 'Purchased Plan'

    repair = models.OneToOneField(
        'repairs.RepairOrder', on_delete=models.CASCADE,
        related_name='warranty', null=True, blank=True
    )
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='warranties')
    warranty_type = models.CharField(max_length=20, choices=WarrantyType.choices)
    duration_days = models.IntegerField(default=90)
    start_date = models.DateField()
    end_date = models.DateField()
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    document = models.FileField(upload_to='warranties/', blank=True, null=True)

    def __str__(self):
        return f"Warranty #{self.id} for {self.customer}"
