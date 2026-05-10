from django.db import models
from django.conf import settings
from core.models import TimeStampedModel


class Invoice(TimeStampedModel):
    class PaymentMethod(models.TextChoices):
        CASH = 'cash', 'Cash'
        CARD = 'card', 'Card/Online'
        ON_PICKUP = 'on_pickup', 'Pay on Pickup'
        UPFRONT = 'upfront', 'Pay Upfront'

    class PaymentStatus(models.TextChoices):
        UNPAID = 'unpaid', 'Unpaid'
        PARTIAL = 'partial', 'Partially Paid'
        PAID = 'paid', 'Paid'

    repair = models.OneToOneField('repairs.RepairOrder', on_delete=models.CASCADE, related_name='invoice')
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='invoices')
    amount_due = models.DecimalField(max_digits=10, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    payment_method = models.CharField(max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    payment_status = models.CharField(max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.UNPAID)
    pdf_file = models.FileField(upload_to='invoices/', blank=True, null=True)
    notes = models.TextField(blank=True)

    @property
    def balance_remaining(self):
        return self.amount_due - self.amount_paid

    def __str__(self):
        return f"Invoice #{self.id} for Repair #{self.repair.id}"


class Payment(TimeStampedModel):
    """Individual payment or deposit records against an invoice."""
    invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=20, choices=Invoice.PaymentMethod.choices)
    reference = models.CharField(max_length=100, blank=True)  # e.g. transaction ID
    note = models.TextField(blank=True)
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Update invoice totals
        invoice = self.invoice
        total_paid = sum(p.amount for p in invoice.payments.all())
        invoice.amount_paid = total_paid
        if total_paid >= invoice.amount_due:
            invoice.payment_status = Invoice.PaymentStatus.PAID
        elif total_paid > 0:
            invoice.payment_status = Invoice.PaymentStatus.PARTIAL
        else:
            invoice.payment_status = Invoice.PaymentStatus.UNPAID
        invoice.save()

    def __str__(self):
        return f"Payment of {self.amount} for Invoice #{self.invoice.id}"
