from rest_framework import serializers
from .models import Invoice, Payment


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['id', 'amount', 'payment_method', 'reference', 'note', 'recorded_by', 'created_at']
        read_only_fields = ['recorded_by', 'created_at']


class InvoiceSerializer(serializers.ModelSerializer):
    payments = PaymentSerializer(many=True, read_only=True)
    balance_remaining = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Invoice
        fields = [
            'id', 'repair', 'customer', 'amount_due', 'amount_paid',
            'balance_remaining', 'payment_method', 'payment_status',
            'pdf_file', 'notes', 'payments', 'created_at'
        ]
        read_only_fields = ['customer', 'amount_paid', 'payment_status', 'pdf_file', 'created_at']


class InvoiceCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = ['repair', 'amount_due', 'payment_method', 'notes']


class RecordPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['amount', 'payment_method', 'reference', 'note']
