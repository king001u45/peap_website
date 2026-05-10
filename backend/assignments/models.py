from django.db import models
from django.conf import settings
from core.models import TimeStampedModel


class Assignment(TimeStampedModel):
    repair = models.OneToOneField('repairs.RepairOrder', on_delete=models.CASCADE, related_name='assignment')
    technician = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, related_name='assignments'
    )
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='assignments_made'
    )
    is_auto = models.BooleanField(default=True)  # auto vs manual assignment
    score = models.FloatField(null=True, blank=True)  # assignment score used

    def __str__(self):
        return f"Assignment: Repair #{self.repair.id} → {self.technician}"
