from django.db import models
from django.conf import settings
from core.models import TimeStampedModel


class RepairOrder(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ASSIGNED = 'assigned', 'Assigned'
        IN_PROGRESS = 'in_progress', 'In Progress'
        ON_HOLD = 'on_hold', 'On Hold'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'
        DISPUTED = 'disputed', 'Disputed'

    class DeviceType(models.TextChoices):
        PHONE = 'phone', 'Phone'
        LAPTOP = 'laptop', 'Laptop/PC'
        TABLET = 'tablet', 'Tablet'
        CONSOLE = 'console', 'Console'
        OTHER = 'other', 'Other'

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='repair_orders'
    )
    technician = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='assigned_repairs'
    )

    # Device info
    device_type = models.CharField(max_length=20, choices=DeviceType.choices)
    device_brand = models.CharField(max_length=100)
    device_model = models.CharField(max_length=100)
    serial_number = models.CharField(max_length=100, blank=True)
    issue_description = models.TextField()

    # Status
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    # Estimated & actual cost
    estimated_cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    final_cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    # Dates
    estimated_completion = models.DateField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    notes = models.TextField(blank=True)  # Internal technician notes

    def __str__(self):
        return f"#{self.id} - {self.device_type} ({self.status})"


class RepairFile(TimeStampedModel):
    class FileType(models.TextChoices):
        DEVICE_PHOTO = 'device_photo', 'Device Photo'
        PROGRESS_PHOTO = 'progress_photo', 'Progress Photo'
        OTHER = 'other', 'Other'

    repair = models.ForeignKey(RepairOrder, on_delete=models.CASCADE, related_name='files')
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    file = models.FileField(upload_to='repairs/%Y/%m/')
    file_type = models.CharField(max_length=20, choices=FileType.choices, default=FileType.OTHER)
    description = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"File for Repair #{self.repair.id}"


class StatusHistory(TimeStampedModel):
    """Tracks every status change on a repair order."""
    repair = models.ForeignKey(RepairOrder, on_delete=models.CASCADE, related_name='status_history')
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    old_status = models.CharField(max_length=20)
    new_status = models.CharField(max_length=20)
    note = models.TextField(blank=True)

    def __str__(self):
        return f"Repair #{self.repair.id}: {self.old_status} → {self.new_status}"
