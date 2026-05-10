from django.db import models
from django.conf import settings
from core.models import TimeStampedModel


class ActivityLog(TimeStampedModel):
    class Action(models.TextChoices):
        REPAIR_CREATED = 'repair_created', 'Repair Created'
        STATUS_CHANGED = 'status_changed', 'Status Changed'
        ASSIGNMENT_CHANGED = 'assignment_changed', 'Assignment Changed'
        PAYMENT_EVENT = 'payment_event', 'Payment Event'
        DISPUTE_EVENT = 'dispute_event', 'Dispute Event'
        FILE_UPLOADED = 'file_uploaded', 'File Uploaded'
        LOGIN = 'login', 'Login'
        LOGOUT = 'logout', 'Logout'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='activity_logs')
    repair = models.ForeignKey('repairs.RepairOrder', on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=30, choices=Action.choices)
    description = models.TextField()

    def __str__(self):
        return f"{self.user} - {self.action} at {self.created_at}"
